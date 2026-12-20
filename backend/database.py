import sqlite3
from contextlib import closing
from pathlib import Path

DATABASE = Path(__file__).resolve().parent / "khetkhali.db"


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

        db.execute("""CREATE TABLE IF NOT EXISTS shares (
            id INTEGER PRIMARY KEY, pickup TEXT NOT NULL, crew TEXT NOT NULL,
            units INTEGER NOT NULL CHECK(units>0), done INTEGER NOT NULL DEFAULT 0,
            phase TEXT NOT NULL, started TEXT NOT NULL, finish TEXT NOT NULL, ended TEXT,
            CHECK(done BETWEEN 0 AND units))""")
        db.execute("CREATE UNIQUE INDEX IF NOT EXISTS one_active_share ON shares(crew) WHERE phase='active'")
