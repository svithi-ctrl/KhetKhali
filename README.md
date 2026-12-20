# KhetKhali

**Clear the field. Beat the deadline. Skip the burn.**

KhetKhali uses AI to understand farmers’ requests and coordinates multiple pickup crews to clear crop residue before winter sowing, offering a practical alternative to stubble burning.

Between harvest and winter sowing, farmers have little time to clear stubble. Burning it can leave nearby families breathing smoke, especially on still winter mornings. KhetKhali helps farmers find a collection plan that fits their sowing deadline, giving them a practical alternative to burning.

## How crews split a field before winter sowing

Imagine a farmer with **10 acres and six hours**. In our demo, that means 12 tonnes of paddy residue. The biggest truck carries 10 tonnes. Even the fastest crew cannot take it all in one trip.

KhetKhali compares how soon different teams can finish, splits the acreage across crews and reserves them together. If a baler breaks down after four acres are cleared, the farmer can replan **only the remaining six**. Crews keep credit for completed work.

The goal is to help farmers sow on time and spare nearby communities smoke from avoidable fires. The prototype tracks acres cleared and estimates residue collected. It does not measure changes in air quality.

**Built locally with AWS open-source tools.** Java code running on Amazon Corretto compares collection plans. Strands Agents connects to a local Qwen model through Ollama to help fill in pickup details from English, Hindi or Hinglish messages.

## Run
Use Python 3.11–3.13 on macOS or Linux, with Bash, curl, tar and shasum. First setup downloads and checks Amazon Corretto 21 and installs Python packages. No AWS account or cloud keys are needed.

- **Standard** · Run `bash start.sh` and open http://127.0.0.1:8010. Multilingual rules work without a model.
- **Optional local AI** · Install and open [Ollama](https://ollama.com/download), then run `bash start-ai.sh` instead. First use downloads Qwen2.5 7B, around 4.7 GB. Run `.venv/bin/python check_ai.py` separately while this server runs to check model contributions.
- **Fresh rehearsal** · After setup, run `bash record-demo.sh` and open http://127.0.0.1:8011 in two tabs of one browser. Each launch uses a disposable database. This launcher can also reuse the team's earlier local runtime on macOS. Stop with Ctrl+C. See [the recording guide](DEMO.md).

## Try the failure case
Choose Farmer → Try 10 acres · 6 hours → Post. On a fresh run at Moga, compare these simulated estimates.

| Plan | A | B | C | Time until the last crew finishes |
|---|---:|---:|---:|---:|
| Fastest | 3.8 ac | 1.4 ac | 4.8 ac | 4 h 06 min |
| Keep B available | 4.1 ac | — | 5.9 ac | 4 h 45 min |

Reserve A + C. As A, report a breakdown after clearing 2 acres. The farmer can assign B the remaining 2.1 acres. C keeps its original 5.9. Once B and C finish, the platform counts one completed field, 10 acres and 12 estimated tonnes.

## How the scheduler works
Each eligible vehicle offers an ordered sequence of 0.1-acre increments. Each increment has a completion minute based on travel, cumulative work at the crew's rate, loading and a 20-minute buffer. Amazon Corretto runs the Java solver in Dispatch.java. For each subset of available crews, it selects the earliest increments until the full demand is covered. Every earlier increment for a crew is included before a later one. No earlier finish could cover enough increments. Ties use crew ID. The interface shows the fastest plan and alternatives that use fewer crews.

A SQLite write transaction rechecks the selected plan and reserves its shares together. A crew can have only one active job across both solo and group paths. On breakdown the server records work already done in tenths of an acre, preserves other assignments and excludes the crew that withdrew. It suggests a replacement for the uncovered amount. If no crew is free, try again after another crew finishes. A time extension is offered only when a later estimate can work with the available equipment.

## Architecture
```mermaid
flowchart TD
    Farmer[Farmer view] --> API[FastAPI]
    Crew[Crew view] --> API
    API --> Rules[Language rules]
    API --> Strands[Strands Agents]
    Strands --> Qwen[Local Ollama and Qwen]
    API --> State[Availability and remaining acreage]
    State --> Java[Amazon Corretto 21 · Dispatch.java]
    API --> DB[(SQLite reservations and progress)]
```

The language model drafts fields for review. Deterministic rules take priority for known inputs including dhai. If local inference fails, the rules remain available. The model cannot reserve crews. See [API notes](API.md).

## Verify
After setup, in the project directory run
```bash
bash -c 'source setup.sh && .venv/bin/python -m unittest discover -s tests && .venv/bin/python check_api.py && .venv/bin/python check_split.py'
```
The integration checks use temporary databases. The language model is optional for the scheduling tests.

## Scope
Ten approximate Punjab town centres, fictional crew bases, 1.2 times straight-line distance, assumed yields, and one load per assignment. Work is divided by acreage, without GPS boundaries, traffic, weather, equipment failure predictions or routing between strips. Crews are simulated as pre-authorized for group dispatch. The farmer chooses a plan. These are separate from individually accepted solo claims. The demo role switcher is not authentication. Keep it on localhost and use fictional data. Completion is self-reported. The counts are estimates, not measured emissions reductions.

## Related work and credits
The project began under the working title ParaliSetu. During final review we discovered [Parali Setu](https://builder.aws.com/content/3KYnNAVsbhoSxVTOdFs3TLY7oy2/parali-setu-building-a-stubble-marketplace-on-aws-in-four-days), a marketplace, and [ClearSky](https://www.akkki.tech/blog/clearsky-stubble-burning-whatsapp), which describes capacity-aware matching and retrying offers. We renamed our project and focused this iteration on parallel allocation and recovery of partially cleared fields. The earlier name remains in Git history.

Built by Svithi and Tushar for Winter Hacks. Development assistance included ChatGPT/Codex. The optional extraction path uses Strands Agents, Ollama and Qwen2.5. The app also uses FastAPI, Pydantic, Uvicorn, HTTPX, SQLite and Amazon Corretto. See requirements.txt and the launch scripts.
