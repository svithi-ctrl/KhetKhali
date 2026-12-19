from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from fastapi.testclient import TestClient
from backend import database

with TemporaryDirectory() as folder:
    database.DATABASE = Path(folder) / "test.db"
    from backend.main import app
    with TestClient(app) as client:
        examples = []
        def call(method, path, expected, body=None):
            response = client.request(method, path, json=body)
            assert response.status_code == expected, response.text
            examples.append(dict(method=method, path=path, request=body,
                                 status=expected, response=response.json()))
            return response.json()

        call("GET", "/crews", 200)
        call("POST", "/extract", 200, {"text": "Location Moga hai. 2 acre dhan kal subah 7 baje."})
        body = dict(location="Moga", crop="Paddy", area=2,
                    deadline=(datetime.now(timezone.utc) + timedelta(hours=3)).isoformat())
        row = call("POST", "/pickups", 201, body)
        path = "/pickups/" + row["id"]
        assert "cancel_token" not in call("GET", path, 200)
        call("GET", "/pickups", 200)
        assert call("GET", path + "/estimate/C", 200)["eligible"]
        call("POST", path + "/claim", 422, {"crew_id":"B"})
        call("POST", path + "/claim", 200, {"crew_id":"A"})
        call("POST", path + "/claim", 409, {"crew_id":"C"})
        second = call("POST", "/pickups", 201, body)
        cancel_path = "/pickups/" + second["id"] + "/cancel"
        call("POST", cancel_path, 403, {"cancel_token":"wrong"})
        call("POST", cancel_path, 200, {"cancel_token":second["cancel_token"]})
        third = call("POST", "/pickups", 201, body)
        call("POST", "/pickups/"+third["id"]+"/claim",422,{"crew_id":"A"})
        call("POST",path+"/release",409,{"crew_id":"B"})
        reopened=call("POST",path+"/release",200,{"crew_id":"A"})
        assert reopened["recommended"]=="C"
        call("POST",path+"/claim",422,{"crew_id":"A"})
        call("POST",path+"/claim",200,{"crew_id":"C"})
        assert call("POST",path+"/complete",200,{"crew_id":"C"})["tonnes"]==2.4
        call("POST",path+"/complete",409,{"crew_id":"C"})
        other=call("POST","/pickups",201,{**body,"location":"Jagraon"})
        assert other["estimates"][0]["distance"]!=row["estimates"][0]["distance"]
        call("POST","/pickups",422,{**body,"location":"Unknown"})
        def attempt(crew):
            return client.post("/pickups/" + third["id"] + "/claim", json={"crew_id":crew}).status_code
        with ThreadPoolExecutor(2) as pool:
            assert sorted(pool.map(attempt, ["A", "C"])) == [200, 409]
        winner=call("GET","/pickups/"+third["id"],200)["crew_id"]
        call("POST","/pickups/"+third["id"]+"/complete",200,{"crew_id":winner})
        jobs=[call("POST","/pickups",201,body)["id"] for _ in range(2)]
        def same_crew(pid):
            return client.post("/pickups/"+pid+"/claim",json={"crew_id":"A"}).status_code
        with ThreadPoolExecutor(2) as pool:
            assert sorted(pool.map(same_crew,jobs))==[200,422]
        urgent=call("POST","/pickups",201,{**body,"deadline":(datetime.now(timezone.utc)+timedelta(minutes=5)).isoformat()})
        assert urgent["recommended"] is None
        extension_path="/pickups/"+urgent["id"]+"/edit"
        change={**body,"deadline":urgent["suggestion"]["deadline"],"previous_deadline":urgent["deadline"],
                "cancel_token":urgent["cancel_token"],"extension":True}
        call("POST",extension_path,403,{**change,"cancel_token":"bad"})
        call("POST",extension_path,409,{**change,"deadline":(datetime.now(timezone.utc)+timedelta(minutes=10)).isoformat()})
        assert call("GET","/pickups/"+urgent["id"],200)["deadline"]==urgent["deadline"]
        candidate=urgent["suggestion"]["crew_id"]
        competing=call("POST","/pickups",201,{**body,"deadline":(datetime.now(timezone.utc)+timedelta(hours=12)).isoformat()})
        call("POST","/pickups/"+competing["id"]+"/claim",200,{"crew_id":candidate})
        call("POST",extension_path,409,change)
        call("POST","/pickups/"+competing["id"]+"/release",200,{"crew_id":candidate})
        assert call("POST",extension_path,200,change)["recommended"]==candidate
        call("POST",extension_path,409,change)
        heavy=call("POST","/pickups",201,{**body,"area":100})
        assert heavy["suggestion"] is None
        call("POST",path+"/edit",409,{**change,"cancel_token":row["cancel_token"]})
        Path("examples.json").write_text(json.dumps(examples, indent=2, ensure_ascii=False))
        print("Tests passed. API requests and responses saved in examples.json.")

