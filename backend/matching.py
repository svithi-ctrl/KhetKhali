from .places import TOWNS, BASES, distance, town
"""Demo crew matching for KhetKhali; requires Amazon Corretto 21.

Times are calculated in minutes; deadlines must include a UTC offset (or Z).
Booking status is deliberately not checked here. The booking endpoint must
perform an atomic conditional claim after checking eligibility.
"""
from datetime import datetime, timezone
from math import floor, isfinite

from pathlib import Path
import subprocess
from functools import lru_cache

COMMAND = ["java", "-cp", str(Path(__file__).resolve().parents[1] / ".classes"), "Dispatch"]
ENGINE = subprocess.check_output(COMMAND, text=True, timeout=10).strip()
if "Corretto" not in ENGINE:
    raise RuntimeError("Start with bash start.sh to use Amazon Corretto.")

@lru_cache(maxsize=1024)
def dispatch(*inputs):
    output = subprocess.check_output(COMMAND + list(map(str, inputs)), text=True, timeout=10)
    if inputs[0]=="split": return output
    travel, collection, total, decision = output.split()
    return int(travel), int(collection), int(total), decision


# Demo assumptions, not live location, capacity, or equipment availability.
RESIDUE_TONNES_PER_ACRE = {"paddy": 1.2, "wheat": 1.0, "sugarcane": 2.0, "other": 1.0}
LOADING_MINUTES = 15
BUFFER_MINUTES = 20
DEMO_CREWS = {
    "A": {"id": "A", "name": "Crew A", "speed": 30, "rate": 1.5, "capacity": 5, "equipment": "Tractor & baler", "equipment_available": True},
    "B": {"id": "B", "name": "Crew B", "speed": 25, "rate": 1.0, "capacity": 3, "equipment": "Tractor & trolley", "equipment_available": True},
    "C": {"id": "C", "name": "Crew C", "speed": 35, "rate": 2.0, "capacity": 10, "equipment": "Baler & truck", "equipment_available": True},
}


def get_crews():
    """Return independent copies of the fictional demo crew profiles."""
    return [dict(crew) for crew in DEMO_CREWS.values()]


def _parse_deadline(value):
    if isinstance(value, datetime):
        result = value
    elif isinstance(value, str):
        try:
            result = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValueError("Deadline must be a valid ISO 8601 timestamp with a timezone.") from exc
    else:
        raise ValueError("Deadline must be a valid ISO 8601 timestamp with a timezone.")
    if result.tzinfo is None or result.utcoffset() is None:
        raise ValueError("Deadline must include a timezone offset, such as +05:30 or Z.")
    return result


def check_eligibility(pickup, crew_id, *, now=None, origin=None):
    """Return eligibility and estimates; optionally inject aware ``now`` for tests.

    Invalid pickup fields or an unknown crew return an ineligible result with a
    reason. Demo equipment availability comes from DEMO_CREWS and should be
    replaced by an authoritative availability check in production.
    """
    result = {"eligible": False, "crew_id": str(crew_id), "distance": None,
              "travel": None, "collection": None, "total": None,
              "available": None, "tonnes": None, "reason": ""}
    crew = DEMO_CREWS.get(str(crew_id))
    if crew is None:
        result["reason"] = "Unknown crew ID."
        return result
    place = town(pickup.get("location","")) if isinstance(pickup,dict) else None
    result["engine"] = ENGINE
    if not place:
        result["reason"] = "Choose a supported Punjab town for routing."
        return result
    result["distance"] = distance(origin or BASES[crew_id], TOWNS[place])
    try:
        if not isinstance(pickup, dict):
            raise ValueError("Pickup must be a dictionary.")
        crop = pickup.get("crop")
        if not isinstance(crop, str) or crop.strip().lower() not in RESIDUE_TONNES_PER_ACRE:
            raise ValueError("Crop must be Paddy, Wheat, Sugarcane, or Other.")
        raw_area = pickup.get("area")
        if isinstance(raw_area, bool):
            raise ValueError("Area must be a positive number in acres.")
        try:
            area = float(raw_area)
        except (TypeError, ValueError) as exc:
            raise ValueError("Area must be a positive number in acres.") from exc
        if not isfinite(area) or area <= 0:
            raise ValueError("Area must be a positive number in acres.")
        deadline = _parse_deadline(pickup.get("deadline"))
        current = now if now is not None else datetime.now(timezone.utc)
        if not isinstance(current, datetime) or current.tzinfo is None or current.utcoffset() is None:
            raise ValueError("Current time must be timezone-aware.")
        tonnes = area * RESIDUE_TONNES_PER_ACRE[crop.strip().lower()]
        if not isfinite(tonnes):
            raise ValueError("Area is too large to calculate a valid estimate.")
        remaining_seconds = (deadline.astimezone(timezone.utc) - current.astimezone(timezone.utc)).total_seconds()
        available = floor(remaining_seconds / 60)
        travel, collection, total, decision = dispatch(
            tonnes, result["distance"], crew["speed"], crew["rate"], crew["capacity"],
            crew["equipment_available"], available, LOADING_MINUTES, BUFFER_MINUTES)
        result.update(engine=ENGINE, travel=travel, collection=collection, total=total,
                      available=available, tonnes=round(tonnes, 6))
        if remaining_seconds <= 0:
            result["reason"] = "Pickup deadline has passed."
        elif decision == "capacity":
            result["reason"] = f"Estimated {tonnes:.2f} tonnes exceeds vehicle capacity of {crew['capacity']} tonnes."
        elif decision == "equipment":
            result["reason"] = "Crew equipment is unavailable."
        elif decision == "late":
            result["reason"] = f"Needs {total} minutes including a {BUFFER_MINUTES}-minute buffer; only {available} whole minutes remain."
        elif decision == "ok":
            result.update(eligible=True, reason="Can complete pickup before deadline")
    except (ValueError, OverflowError) as exc:
        result["reason"] = str(exc) or "Invalid pickup data."
    return result


def rank_crews(pickup, *, now=None):
    """Return eligible crew results ordered by total completion time, then ID."""
    # Use the same instant for all crews, including near a deadline boundary.
    current = now if now is not None else datetime.now(timezone.utc)
    results = [check_eligibility(pickup, crew["id"], now=current) for crew in get_crews()]
    return sorted((item for item in results if item["eligible"]), key=lambda item: (item["total"], item["crew_id"]))
