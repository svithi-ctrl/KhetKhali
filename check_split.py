"""Integration checks using a new disposable database per test process."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from tempfile import TemporaryDirectory
from pathlib import Path
from fastapi.testclient import TestClient
from backend import database

with TemporaryDirectory() as temp:
    database.DATABASE=Path(temp)/'test.db'
    from backend.main import app,connect
    client=TestClient(app)

    def post(url,data,status=200):
        response=client.post(url,json=data)
        assert response.status_code==status,(url,status,response.status_code,response.text[:300])
        return response.json()

    def new(area=10,hours=6):
        data=dict(area=area,location='Moga',crop='Paddy',
                  deadline=(datetime.now(timezone.utc)+timedelta(hours=hours)).isoformat())
        r=post('/pickups',data,201)
        return r,'/pickups/'+r['id']

    r,path=new()
    assert r['solo_count']==0 and [len(p['team']) for p in r['plans']]==[3,2]
    assert [p['margin'] for p in r['plans']][0]>r['plans'][1]['margin']>=0
    for p in r['plans']:
        assert sum(s['units'] for s in p['team'])==100
        assert all(s['tonnes']<={'A':5,'B':3,'C':10}[s['crew']] for s in p['team'])
    token=r['cancel_token']
    body=dict(cancel_token=token,key=r['plans'][1]['key'])
    post(path+'/reserve',dict(body,cancel_token='bad'),403)
    with ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(lambda _:client.post(path+'/reserve',json=body).status_code,range(2)))==[200,409]
    row=client.get(path).json()
    assert row['status']=='coordinated' and len(row['shares'])==2
    other,u=new(1)
    post(u+'/claim',{'crew_id':'A'},422)
    post(path+'/cancel',{'cancel_token':token},409)
    def change(s,operation='complete',area=0,status=200):
        return post(path+'/share',dict(share_id=s['id'],crew_id=s['crew'],action=operation,cleared=area),status)
    a,c=row['shares']
    change(a,'withdraw',5,422)
    rescue=change(a,'withdraw',2)
    assert rescue['unassigned']==2.1 and rescue['cleared']==2 and rescue['shares'][1]['phase']=='active'
    change(a,'withdraw',2,409)
    replacement=rescue['plans'][0]
    assert replacement['team'][0]['crew']=='B' and replacement['team'][0]['units']==21
    assigned=post(path+'/reserve',dict(body,key=replacement['key']))
    b=assigned['shares'][-1]
    assert change(c)['status']=='coordinated'
    done=change(b)
    assert done['cleared']==10 and done['tonnes']==12 and done['status']=='completed'
    change(b,status=409)
    r,path=new(10,1)
    assert not r['plans'][0]['fits'] and r['suggestion']
    post(path+'/reserve',dict(cancel_token=r['cancel_token'],key=r['plans'][0]['key']),409)
    larger,_=new(20)
    assert not larger['plans'] and not larger['suggestion']
    print('PASS: split, capacity, race, ownership, overbooking, withdrawal, partial recovery, deadlines and completion')
