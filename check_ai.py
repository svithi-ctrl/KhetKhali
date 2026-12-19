"""Optional live check. Run with .venv/bin/python check_ai.py while the AI app runs."""
import httpx

samples = [
    ("Moga mein do acre dhan kal subah 7 baje", "Moga"),
    ("Two acres of paddy in Moga by tomorrow at 7 am", "Moga"),
    ("मोगा में दो एकड़ धान कल सुबह ७ बजे", "मोगा")
]
with httpx.Client(base_url="http://127.0.0.1:8010", trust_env=False, timeout=25) as client:
    passed = 0
    for text,place in samples:
        r=client.post("/extract",json={"text":text})
        r.raise_for_status()
        d=r.json()
        ok=(d.get("area")==2 and "area" in d.get("ai_fields",[]) and
            d.get("location")==place and d.get("crop")=="Paddy" and
            "T07:00" in (d.get("deadline") or ""))
        print("PASS" if ok else "REVIEW",text,d)
        passed+=int(ok)
    print(f"{passed}/3 live samples passed")
    raise SystemExit(0 if passed==3 else 1)
