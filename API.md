# Local API
See /docs for interactive schemas. Send JSON. Use a timezone offset on all deadlines.

- GET /towns, /crews, /pickups, /pickups/{id}
- POST /extract with {"text":"2 acres of paddy in Moga by tomorrow at 7 am"} returns a draft only.
- POST /pickups with location, crop, area and deadline returns 201 and a private cancel_token. Read endpoints omit it.
- GET /pickups/{id}/estimate/{crew_id} returns a fresh estimate. Open pickup records include estimates and recommended crew ID or null.
- POST /pickups/{id}/claim, /release or /complete under the same pickup path with {"crew_id":"A"}. Release reopens the pickup. Completion closes it.
- POST /pickups/{id}/cancel with cancel_token cancels an open request.

403 indicates an invalid cancellation token, 404 a missing pickup, 409 an incompatible status or crew, 422 invalid input or an ineligible claim. Crew selection is a simulation. Never expose this API publicly.

POST /pickups/{id}/edit accepts the same fields as creation with cancel_token, previous_deadline and optional extension. The owner can edit open requests, including expired ones. An extension must move the deadline later and have an eligible crew at save time. A stale deadline or a changed booking returns 409. A suggestion is an estimate, never a reservation.

## Coordinated work
GET /pickups/{id} includes plans, shares, cleared and unassigned acres. Assignment units are tenths of an acre. Every plan key is opaque. Dates use ISO 8601 with offsets.

- POST /pickups/{id}/reserve with cancel_token and key re-evaluates the plan under a write lock and assigns all shares. Applies to new and recovery plans. 409 means the preview is stale or infeasible.
- POST /pickups/{id}/share with crew_id, share_id and action "withdraw" plus cleared (acres), or action "complete" for the entire assignment. A withdrawal is final for that crew on this field.
- A coordinated pickup stays coordinated until all work is accounted for. Editing location, area, crop and cancelling are locked while coordinated. Use the offered extension for a late replacement.
- Only open, unassigned requests can be claimed solo. An expired request has expired=true and retains open storage state until edited or cancelled.
