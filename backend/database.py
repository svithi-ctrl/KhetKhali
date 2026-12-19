import sqlite3
from contextlib import closing
from pathlib import Path

DATABASE = Path(__file__).resolve().parent / "paralisetu.db"


def create_database():
    with closing(sqlite3.connect(DATABASE, timeout=10)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        db.execute("""
            CREATE TABLE IF NOT EXISTS pickups (
                id TEXT PRIMARY KEY,
                location TEXT NOT NULL,
                crop TEXT NOT NULL,
                area REAL NOT NULL,
                deadline TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                crew_id TEXT,
                created_at TEXT NOT NULL
            )
        """)
        # Add fields to earlier demo databases without deleting existing pickups.
        db.execute("CREATE TABLE IF NOT EXISTS releases (pickup TEXT, crew TEXT, PRIMARY KEY(pickup,crew))")
        columns = {row[1] for row in db.execute("PRAGMA table_info(pickups)")}
        for name, kind in {"completed_at":"TEXT","cancel_token": "TEXT", "booked_at": "TEXT",
                           "travel": "INTEGER", "total": "INTEGER"}.items():
            if name not in columns:
                db.execute(f"ALTER TABLE pickups ADD COLUMN {name} {kind}")

