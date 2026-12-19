# ParaliSetu
A farmer has three hours to clear a field. Which collection crew can actually finish in time? ParaliSetu compares arrival, equipment, load, collection time and a 20-minute buffer. If a crew withdraws, the farmer sees the next feasible option.

## Run locally
Use a fresh directory, Python 3.11–3.13 and a Mac or Linux laptop with bash, curl, tar and shasum. First launch needs internet to download dependencies and verify Amazon Corretto 21. No AWS credentials or paid services are used.

- Run `bash start.sh` for the rules-only language extractor and full scheduling demo.
- For AI, install and open [Ollama](https://ollama.com/download/mac), then run `bash start-ai.sh`. The launcher downloads Qwen2.5 7B if missing, installs Strands and warms up the model.
- Open http://127.0.0.1:8010 in two tabs. Use farmer and crew views. Stop with Ctrl+C before switching modes. API docs at http://127.0.0.1:8010/docs.
- Run `.venv/bin/python check_ai.py` in a second terminal in the same folder to test three live model examples. It creates no bookings. A REVIEW result means inspect the returned fields and source before recording.
- Run `bash -c 'source setup.sh && .venv/bin/python check_api.py'` after installation to check the backend in a temporary SQLite database.

## Architecture
```mermaid
flowchart TD
    UI[Farmer and crew views] --> API[FastAPI]
    API --> Rules[Local language rules]
    API --> Strands[Strands Agents]
    Strands --> Qwen[Ollama · Qwen 2.5 7B]
    API --> Schedule[Availability and ranking]
    Schedule --> Java[Dispatch.java · Amazon Corretto 21]
    Schedule --> DB[(SQLite)]
```

**Amazon Corretto** executes travel, loading, capacity, equipment and deadline checks. Python estimates distance, caches equivalent Java calculations and ranks eligible crews by earliest finish, then crew ID. SQLite serializes competing writes. The system recommends a crew and waits for an explicit claim.

**Strands Agents** calls a local model to supplement regex extraction. Suggestions can be wrong. Existing rule values take priority. The farmer checks all fields before posting. If the model is unavailable, slow, busy or returns unusable output the form can still use rules. A field listed in ai_fields came from the model. A combined source label may also indicate that the model agreed with the rules.

## Demo assumptions and limits
- Ten Punjab town centres, fictional crew bases and speeds. Distance is great-circle distance multiplied by 1.2, minimum 1 km. These are illustrative estimates without road or traffic data. See backend/places.py. Unsupported towns are rejected.
- One active pickup per crew. A busy crew stays blocked until completion or withdrawal, even after its estimated finish. After completion its next journey starts from the last town. No future booking queue. Releasing a job excludes that crew from the same job. Other crews must claim it themselves.
- Totals use crew-reported completions and assumed residue per acre. They do not measure actual emissions avoided. A demo completion can be recorded immediately.
- The role selector simulates identities. There is no crew authentication. Use fictional data on localhost only. Farmer cancellation uses a token stored by that browser. Data stays in backend/paralisetu.db. New folders start empty.
- AI-assisted development included ChatGPT/Codex. The interface labels its AI-generated field illustration. See DEMO.md for the walkthrough.

### When the deadline is too tight
Check the earliest feasible finish and choose **Extend deadline**. A suggested time includes extra room for the farmer to respond. The API checks availability again on save. If no available crew has suitable capacity or equipment, changing the time alone cannot help. Use **Edit request** for corrections. Crew filters separate expired jobs from the current list. Platform totals include all crews.
