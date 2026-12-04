# API status

Server: https://poultrybook-api-k12i.onrender.com/api/v1  (free hosting: the first request after a quiet period can take up to a minute)

## Connected (from the Postman collection)
| App feature | Request |
|---|---|
| Sign up | POST /auth/register  {name, email, password}, then POST /auth/login |
| Log in | POST /auth/login  {email, password} -> {token, user{id}} |
| Create farm | POST /farms  {ownerId, name, location}  -> {data{id}} |
| Farm name (Overview, Daily Log, reports) | GET /farms |
| Create flock (first flock + New Flock) | POST /flocks  {farmId, birdTypeId, name, quantity, startDate} -> {data{id}} |
| Daily log | POST /logs  {flockId, logDate, eggsGood, eggsCracked, feedQuantity, mortalityCount, waterQuantity, clientUuid} |
| Offline logs | POST /sync/batch  {client_id, batch_id, entries[{entity:'daily_log', client_uuid, payload{...}}]} |
| Flock numbers + Metrics card | GET /metrics/{flockId} (response shape not documented: shown as received) |
All requests after login send `Authorization: Bearer <token>`; an expired token (401) sends the user back to login.

## Kept on the device for now (the collection has no endpoints for these)
- Finance: sales, expenses, profit and the exported report (PDF, CSV, WhatsApp text).
- Vaccination schedule and reminders (and the alerts built from them).
- Daily-log extras the API does not accept: small and dirty eggs, cause of death, attendant note.
- Flocks list details: pen, current feed, edits to a flock. The list itself is the flocks created on this device.
- Attendants, roles and permissions, activity feed, profile edits, login verification.

## Needed from the backend
1. GET /flocks (by farm), GET /flocks/{id}, PATCH /flocks/{id}, with pen, current feed, status.
2. Bird types: ids for Layer and Broiler (or GET /bird-types). Both currently use the one id from the collection (js/config.js).
3. Document the GET /metrics/{flockId} response so the Flocks and Overview numbers can use it, plus a dashboard summary (feed stock, mortality limit).
4. Finance: POST/GET sales and expenses, and a monthly profit-and-loss report.
5. Vaccinations: schedule, mark administered, snooze; they can also feed Alerts.
6. Extra daily-log fields: small/dirty eggs, mortality cause, note.
7. Attendants and roles (CRUD with permissions), activity feed.
8. Forgot password, change password, update profile, login verification.
9. Phone-number sign-in: the API takes an email only, so the app asks for an email at sign-up and login.
