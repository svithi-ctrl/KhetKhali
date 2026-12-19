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
