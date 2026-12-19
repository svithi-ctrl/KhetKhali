"""Conservative multilingual rule-based pickup extraction, without dependencies.

Phase 1 only: no language-model API is called. The farmer must review/edit all
fields. Relative dates and times are interpreted in fixed Indian Standard Time.
"""
from datetime import datetime, timedelta, timezone
import re

IST = timezone(timedelta(hours=5, minutes=30))


def extract_details(text, *, now=None):
    """Extract known fields without guessing; unresolved ambiguity is reported.

    ``now`` is optional and timezone-aware, useful for reproducible tests.
    """
    if not isinstance(text, str):
        raise ValueError("Text must be a string.")
    current = now if now is not None else datetime.now(IST)
    if current.tzinfo is None or current.utcoffset() is None:
        raise ValueError("Current time must be timezone-aware.")
    current = current.astimezone(IST)
    # Python's int()/float() recognize Devanagari digits as well as ASCII digits.
    result = {"location": None, "crop": None, "area": None, "deadline": None,
              "missing_fields": [], "ambiguous_fields": [], "source": "rules"}
    flags = result["ambiguous_fields"]
    crops = {
        "Paddy": r"\b(?:paddy|rice|dhan)\b|धान|चावल",
        "Wheat": r"\b(?:wheat|gehu|gehun)\b|गेहूं|गेहूँ|गेंहू|गेहू",
        "Sugarcane": r"\b(?:sugarcane|ganna)\b|गन्ना",
    }
    found_crops = [name for name, pattern in crops.items() if re.search(pattern, text, re.I)]
    if len(found_crops) == 1:
        result["crop"] = found_crops[0]
    elif len(found_crops) > 1:
        flags.append("crop")

    # Resolve common fractional acreage before the model can propose a value.
    fractions = {
        "dhai": 2.5, "dhaai": 2.5, "dhayi": 2.5, "ढाई": 2.5,
        "dedh": 1.5, "derh": 1.5, "डेढ़": 1.5, "डेढ़": 1.5,
        "aadha": 0.5, "adha": 0.5, "आधा": 0.5, "half": 0.5,
        "two and a half": 2.5, "one and a half": 1.5,
    }
    words = "|".join(map(re.escape, fractions))
    acres = re.findall(
        rf"(?<![\w.])({words}|\d+(?:\.\d+)?)\s*(?:acres?\b|एक(?:ड़|ड़|ड|र)(?![\u0900-\u0963]))",
        " ".join(text.casefold().split()))
    if len(acres) == 1:
        number = fractions[acres[0]] if acres[0] in fractions else float(acres[0])
        if number > 0:
            result["area"] = int(number) if number.is_integer() else number
    elif len(acres) > 1:
        flags.append("area")

    # Explicit labels and simple named-place constructions only. Avoid treating
    # generic field phrases ("khet mein", "my field in") as named places.
    locations = []
    patterns = [
        r"\b(?:location|village|city)\s*(?:is\s+|:|=\s*)?\s*([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F .'-]*?)(?=\s+(?:hai|है|is)\b|[,.!?।]|$)",
        r"\b(?:in|at)\s+([A-Z][A-Za-z'-]*(?:\s+[A-Z][A-Za-z'-]*){0,2})(?=[,.!?]|\s+(?:by|before|tomorrow|today)\b|$)",
        r"([\u0900-\u097F][\u0900-\u097F\u200c\u200d'-]*)\s+में",
    ]
    for pattern in patterns:
        for match in re.finditer(pattern, text, re.I if pattern == patterns[0] else 0):
            candidate = match.group(1).strip(" .,-")
            if candidate.lower() not in {"my field", "the field", "khet", "farm", "field", "खेत", "मेरे", "घर", "मुझे"}:
                locations.append(candidate)
    unique = list(dict.fromkeys(locations))
    if len(unique) == 1:
        result["location"] = unique[0]
    elif len(unique) > 1:
        flags.append("location")

    # Do not infer a time of day from a bare number. 'kal/कल' is ambiguous in
    # Hindi (yesterday/tomorrow); interpret as tomorrow only in request context
    # and flag for confirmation in every case.
    has_tomorrow = bool(re.search(r"\btomorrow\b", text, re.I))
    has_today = bool(re.search(r"\btoday\b|\baaj\b|आज", text, re.I))
    has_kal = bool(re.search(r"\bkal\b|कल", text, re.I))
    if sum([has_tomorrow, has_today, has_kal]) > 1:
        flags.append("deadline")
    day = current.date() + timedelta(days=1 if (has_tomorrow or has_kal) else 0) if (has_tomorrow or has_today or has_kal) else None
    if has_kal and "deadline" not in flags:
        flags.append("deadline")
    time_match = re.search(r"(?:\bat\s+)?(?<![\d.])(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|baje|बजे|o['’]?clock)\b", text, re.I)
    # Hindi letters do not always create a word boundary at end; separate form.
    if not time_match:
        time_match = re.search(r"(?<![\d.])(\d{1,2})(?::(\d{2}))?\s*(बजे)", text)
    if not time_match:
        time_match = re.search(r"\bat\s+(\d{1,2})(?::(\d{2}))?()(?=\s|[.,!?]|$)", text, re.I)
    if day and time_match:
        hour, minute = int(time_match.group(1)), int(time_match.group(2) or 0)
        marker = time_match.group(3).lower().replace('.', '')
        morning = bool(re.search(r"\bmorning\b|\bsubah\b|सुबह", text, re.I))
        afternoon = bool(re.search(r"\bafternoon\b|\bdopahar\b|दोपहर", text, re.I))
        evening = bool(re.search(r"\bevening\b|\bshaam\b|शाम|\bnight\b|रात", text, re.I))
        pm = marker == 'pm' or afternoon or evening
        am = marker == 'am' or morning
        if hour < 1 or hour > 12 or minute > 59 or (am and pm):
            if "deadline" not in flags: flags.append("deadline")
        elif not am and not pm:
            if "deadline" not in flags: flags.append("deadline")
        else:
            hour = hour % 12 + (12 if pm else 0)
            result["deadline"] = datetime(day.year, day.month, day.day, hour, minute, tzinfo=IST).isoformat()
    elif day or time_match:
        if "deadline" not in flags: flags.append("deadline")

    result["missing_fields"] = [key for key in ("location", "crop", "area", "deadline") if result[key] is None]
    return result
