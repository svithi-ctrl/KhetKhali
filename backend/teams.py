"""Parallel one-load dispatch. The unit of work is one tenth of an acre."""
from collections import defaultdict
from datetime import datetime, timedelta
from .matching import (dispatch, DEMO_CREWS, RESIDUE_TONNES_PER_ACRE,
                       LOADING_MINUTES, BUFFER_MINUTES)
from .places import TOWNS, distance, town


def load_shares(db, positions, busy, last):
    groups = defaultdict(list)
    for row in db.execute("""SELECT s.*,p.location FROM shares s JOIN pickups p
                             ON p.id=s.pickup ORDER BY s.id"""):
        cid = row['crew']
        groups[row['pickup']].append(dict(row))
        if row['phase']=='active':
            busy[cid]=row['finish']
        elif row['done'] and row['ended']>last.get(cid,''):
            last[cid]=row['ended']
            positions[cid]=TOWNS[town(row['location'])]
    return groups


def plan(data, state):
    positions,busy,released,now,groups=state
    pid=data['id']
    shares=groups.get(pid,[])
    active=[s for s in shares if s['phase']=='active']
    done=sum(s['done'] for s in shares)
    demand=round(data['area']*10)-done-sum(s['units'] for s in active)
    assert demand>=0
    deadline=datetime.fromisoformat(data['deadline'])
    locked=max([datetime.fromisoformat(s['finish']) for s in active],default=now)
    result=dict(shares=shares,cleared=done/10,unassigned=demand/10,plans=[],
                pending_finish=locked.isoformat() if active else None,
                overdue=any(datetime.fromisoformat(s['finish'])<now for s in active))
    if not demand or data['status'] not in ('open','coordinated'):
        return result
    place=town(data['location'])
    if not place:return result
    intensity=round(10*RESIDUE_TONNES_PER_ACRE[data['crop'].lower()])
    args=['split',demand,intensity,LOADING_MINUTES+BUFFER_MINUTES]
    distances={}
    for cid,c in DEMO_CREWS.items():
        if cid in busy or (pid,cid) in released or not c['equipment_available']:
            continue
        distances[cid]=distance(positions[cid],TOWNS[place])
        args.extend([cid,distances[cid],c['speed'],round(c['rate']*100),round(c['capacity']*100)])
    if not distances:return result
    options=[]
    for line in dispatch(*args).splitlines():
        parts=line.split()
        team=[]
        for cid,u,m in zip(parts[::3],parts[1::3],parts[2::3]):
            units,minutes=int(u),int(m)
            team.append(dict(crew=cid,units=units,acres=units/10,tonnes=units*intensity/100,
                             km=distances[cid],minutes=minutes,
                             finish=(now+timedelta(minutes=minutes)).isoformat()))
        finish=max(locked,now+timedelta(minutes=max(x['minutes'] for x in team)))
        key='-'.join(f"{x['crew']}.{x['units']}.{x['minutes']}" for x in team)
        key+=f"/{len(shares)}/{data['deadline']}/{data['crop']}/{data['location']}"
        options.append(dict(key=key,team=team,finish=finish.isoformat(),fits=finish<=deadline,
                            margin=int((deadline-finish).total_seconds()//60)))
    options.sort(key=lambda x:(x['finish'],len(x['team']),x['key']))
    result['solo_count']=sum(len(o['team'])==1 and o['fits'] for o in options)
    if options:
        # Show the fastest plan, plus faster-than-solo alternatives with fewer crews.
        for opt in options:
            if not result['plans'] or len(opt['team'])<len(result['plans'][-1]['team']):
                result['plans'].append(opt)
        first=options[0]
        if not first['fits']:
            finish=datetime.fromisoformat(first['finish'])
            target=finish.replace(second=0,microsecond=0)+timedelta(minutes=30-finish.minute%15)
            result['suggestion']=dict(crew_id='+'.join(s['crew'] for s in first['team']),
                                      finish=first['finish'],deadline=target.isoformat())
    return result
