import math
import unittest
from datetime import datetime,timezone,timedelta
from backend.matching import DEMO_CREWS,RESIDUE_TONNES_PER_ACRE
from backend.places import BASES,TOWNS,distance
from backend.teams import plan


class SolverTests(unittest.TestCase):
    def test_against_exhaustive_search(self):
        now=datetime.now(timezone.utc)
        for crop,units,place in [('Paddy',100,'Moga'),('Wheat',58,'Ludhiana'),('Sugarcane',70,'Jagraon'),('Paddy',151,'Moga')]:
            with self.subTest(crop=crop,units=units):
                data=dict(id='field',area=units/10,crop=crop,location=place,status='open',
                          deadline=(now+timedelta(hours=8)).isoformat())
                options=plan(data,(BASES,{},set(),now,{}))['plans']
                def minutes(cid,u):
                    if not u:return 0
                    c=DEMO_CREWS[cid]
                    tonnes=round(u*RESIDUE_TONNES_PER_ACRE[crop.lower()]/10,4)
                    if tonnes>c['capacity']:return math.inf
                    return math.ceil(distance(BASES[cid],TOWNS[place])*60/c['speed'])+35+math.ceil(tonnes*60/c['rate']-1e-8)
                costs={cid:[minutes(cid,n) for n in range(units+1)] for cid in 'ABC'}
                expected=min(max(costs['A'][a],costs['B'][b],costs['C'][units-a-b])
                             for a in range(units+1) for b in range(units-a+1))
                actual=max(s['minutes'] for s in options[0]['team']) if options else math.inf
                self.assertEqual(actual,expected)
