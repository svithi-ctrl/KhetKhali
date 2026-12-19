from contextlib import closing
from datetime import datetime, timezone, timedelta
from typing import Literal
from uuid import uuid4
import sqlite3

from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import AwareDatetime, BaseModel, Field

from .places import TOWNS, BASES, town
from .matching import RESIDUE_TONNES_PER_ACRE
from .database import DATABASE, create_database
from .matching import get_crews, check_eligibility
from .local_ai import extract_details

app = FastAPI(title="ParaliSetu")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"http://{host}:{port}" for host in ("localhost", "127.0.0.1")
                   for port in (5500, 5173, 3000)],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
create_database()


class PickupRequest(BaseModel):
    location: str = Field(min_length=1, max_length=100)
    crop: Literal["Paddy", "Wheat", "Sugarcane", "Other"]
    area: float = Field(gt=0, le=10000, allow_inf_nan=False)
    deadline: AwareDatetime


class Description(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


CrewID = Literal["A", "B", "C"]


class Claim(BaseModel):
    crew_id: CrewID


class Cancellation(BaseModel):
    cancel_token: str


def connect():
    db = sqlite3.connect(DATABASE, timeout=10)
    db.row_factory = sqlite3.Row
    return db


def availability(db):
    positions = dict(BASES)
    busy = {}
    for row in db.execute("SELECT * FROM pickups WHERE status IN ('booked','completed') ORDER BY completed_at"):
        cid = row['crew_id']
        if row['status']=='completed':
            positions[cid] = TOWNS.get(town(row['location']), BASES[cid])
        else:
            busy[cid] = (datetime.fromisoformat(row['booked_at']) + timedelta(minutes=row['total'])).isoformat()
    released = {(r[0],r[1]) for r in db.execute("SELECT pickup,crew FROM releases")}
    return positions,busy,released,datetime.now(timezone.utc)


def evaluate(data,cid,state):
    positions,busy,released,now = state
    e = check_eligibility(data,cid,now=now,origin=positions[cid])
    if e['total'] is not None:
        e['arrival']=(now+timedelta(minutes=e['travel'])).isoformat()
        e['finish']=(now+timedelta(minutes=e['total'])).isoformat()
        e['margin']=e['available']-e['total']
    if data['status']!='open':
        e.update(eligible=False,reason='Pickup is already '+data['status']+'.')
    elif (data['id'],cid) in released:
        e.update(eligible=False,reason='Crew withdrew from this pickup.',blocked='released')
    elif cid in busy:
        e.update(eligible=False,reason='Finish the current booking first.',blocked='busy',busy_until=busy[cid])
    return e


def public(row,state):
    data=dict(row)
    data.pop('cancel_token',None)
    data['crew']=next((c for c in get_crews() if c['id']==data['crew_id']),None)
    data['tonnes']=round(data['area']*RESIDUE_TONNES_PER_ACRE[data['crop'].lower()],3)
    if data['crew']:
        data['crew'].update(travel=data['travel'],total=data['total'])
    if data['status']=='open':
        data['estimates']=[evaluate(data,c['id'],state) for c in get_crews()]
        best=min((e for e in data['estimates'] if e['eligible']),key=lambda e:(e['total'],e['crew_id']),default=None)
        data['recommended']=best['crew_id'] if best else None
        data['expired']=datetime.fromisoformat(data['deadline']) <= state[3]
        data['suggestion']=None
        if not best:
            # Re-run dispatch with a relaxed deadline, preserving all other constraints.
            probe={**data,'deadline':(state[3]+timedelta(days=1)).isoformat()}
            options=[evaluate(probe,c['id'],state) for c in get_crews()]
            first=min((e for e in options if e['eligible']),key=lambda e:e['total'],default=None)
            if first:
                finish=datetime.fromisoformat(first['finish'])
                target=finish.replace(second=0,microsecond=0)+timedelta(minutes=30-finish.minute%15)
                data['suggestion']=dict(crew_id=first['crew_id'],finish=first['finish'],deadline=target.isoformat())
        data['released']=sorted(c for p,c in state[2] if p==data['id'])
    return data


def find(db, pickup_id):
    row = db.execute("SELECT * FROM pickups WHERE id = ?", (pickup_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Pickup not found.")
    return row


@app.get("/health")
def home():
    return {"message": "ParaliSetu backend is running!"}


@app.get("/crews")
def crews():
    return get_crews()


@app.post("/extract")
def extract(body: Description):
    if not body.text.strip():
        raise HTTPException(422, "Describe the field first.")
    return extract_details(body.text)


@app.post("/pickups", status_code=201)
def create_pickup(body: PickupRequest):
    now = datetime.now(timezone.utc)
    if not body.location.strip() or body.deadline <= now:
        raise HTTPException(422, "Enter a location and a future deadline.")
    if not town(body.location):
        raise HTTPException(422,"Choose a demo town: "+", ".join(TOWNS))
    pickup_id = "PS-" + uuid4().hex[:12].upper()
    token = uuid4().hex
    with closing(connect()) as db, db:
        db.execute("""
            INSERT INTO pickups (id, location, crop, area, deadline, created_at, cancel_token)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (pickup_id, body.location.strip(), body.crop, body.area,
              body.deadline.astimezone(timezone.utc).isoformat(), now.isoformat(), token))
        return {**public(find(db, pickup_id),availability(db)), "cancel_token": token}


@app.get("/pickups")
def list_pickups():
    with closing(connect()) as db:
        db.execute("BEGIN")
        state=availability(db)
        return [public(row,state) for row in db.execute("SELECT * FROM pickups ORDER BY created_at DESC")]


@app.get("/pickups/{pickup_id}")
def get_pickup(pickup_id: str):
    with closing(connect()) as db:
        db.execute("BEGIN")
        return public(find(db, pickup_id),availability(db))


@app.get("/pickups/{pickup_id}/estimate/{crew_id}")
def estimate(pickup_id: str, crew_id: CrewID):
    with closing(connect()) as db:
        db.execute("BEGIN")
        return evaluate(dict(find(db,pickup_id)),crew_id,availability(db))


@app.post("/pickups/{pickup_id}/claim")
def claim(pickup_id: str, body: Claim):
    with closing(connect()) as db, db:
        # Acquire the write lock before checking the deadline and availability.
        db.execute("BEGIN IMMEDIATE")
        row = find(db, pickup_id)
        if row["status"] != "open":
            raise HTTPException(409, "Pickup is already " + row["status"] + ".")
        now = datetime.now(timezone.utc)
        result = evaluate(dict(row), body.crew_id, availability(db))
        if not result["eligible"]:
            raise HTTPException(422, result["reason"])
        db.execute("""
            UPDATE pickups SET status='booked', crew_id=?, booked_at=?, travel=?, total=?
            WHERE id=? AND status='open'
        """, (body.crew_id, now.isoformat(), result["travel"], result["total"], pickup_id))
        return public(find(db, pickup_id),availability(db))


@app.post("/pickups/{pickup_id}/cancel")
def cancel(pickup_id: str, body: Cancellation):
    with closing(connect()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        row = find(db, pickup_id)
        if row["cancel_token"] != body.cancel_token:
            raise HTTPException(403, "Use the original farmer's cancellation token.")
        if row["status"] != "open":
            raise HTTPException(409, "Only open pickups can be cancelled.")
        db.execute("UPDATE pickups SET status='cancelled' WHERE id=?", (pickup_id,))
        return public(find(db, pickup_id),availability(db))


class Revision(PickupRequest):
    cancel_token: str
    previous_deadline: AwareDatetime
    extension: bool = False


@app.post("/pickups/{pickup_id}/edit")
def edit_pickup(pickup_id: str, body: Revision):
    with closing(connect()) as db,db:
        db.execute("BEGIN IMMEDIATE")
        row=find(db,pickup_id)
        if not row['cancel_token'] or row['cancel_token']!=body.cancel_token:
            raise HTTPException(403,"Only the original browser can edit this request.")
        if row['status']!='open' or datetime.fromisoformat(row['deadline'])!=body.previous_deadline:
            raise HTTPException(409,"Request changed. Refresh and try again.")
        if not town(body.location) or body.deadline<=datetime.now(timezone.utc):
            raise HTTPException(422,"Choose a supported town and a future deadline.")
        if body.extension and body.deadline<=body.previous_deadline:
            raise HTTPException(422,"Pick a later deadline.")
        db.execute("UPDATE pickups SET location=?,area=?,crop=?,deadline=? WHERE id=?",
                   (body.location.strip(),body.area,body.crop,body.deadline.astimezone(timezone.utc).isoformat(),pickup_id))
        updated=public(find(db,pickup_id),availability(db))
        if body.extension and not updated['recommended']:
            raise HTTPException(409,"No crew can meet this time now. Refresh for a new estimate.")
        return updated


@app.post("/pickups/{pickup_id}/{action}")
def change_booking(pickup_id: str, action: Literal['release','complete'], body: Claim):
    with closing(connect()) as db,db:
        db.execute("BEGIN IMMEDIATE")
        row=find(db,pickup_id)
        if row['status']!='booked' or row['crew_id']!=body.crew_id:
            raise HTTPException(409,"Only the booked demo crew can change this pickup.")
        if action=='release':
            db.execute("INSERT INTO releases VALUES (?,?)",(pickup_id,body.crew_id))
            db.execute("UPDATE pickups SET status='open',crew_id=NULL,booked_at=NULL,total=NULL,travel=NULL WHERE id=?",(pickup_id,))
        else:
            db.execute("UPDATE pickups SET status='completed',completed_at=? WHERE id=?",(datetime.now(timezone.utc).isoformat(),pickup_id))
        return public(find(db,pickup_id),availability(db))


@app.get('/towns')
def towns():
    return list(TOWNS)


# Register the website after the API routes so both share a single origin.
app.mount("/", StaticFiles(directory=Path(__file__).resolve().parents[1] / "frontend", html=True), name="website")
