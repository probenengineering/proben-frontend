# Command Center — backend to-do

**Updated 2026-11-30.** Only what the backend still needs to do. Shipped items are removed
(answered in `command-center-2026-11-29-frontend.md`).

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs`.

## 1. Deploy the 29 November build

`/api/commandcenter/docs-json` returned `503 SERVICE_UNAVAILABLE` on 30 November. The files
service already has the `personal_document` and `time_off_attachment` purposes. The app can't
switch to the new routes (pick-up requests, documents, change requests, leave types, shift team,
issues) until the commandcenter service is back up with this build.

## 2. Seed data (R1)

Not covered in the 29 November response. Still needed:

- Rerun the updated seed batch so each fixture home has a colleague (Team tab) and a colleague
  coverage shift.
- A second account with provider-wide `org.manage` (Add task, manual clock-in review).
- In the fixtures: 2 open shifts in the next 7 days at the fixture homes, one with a role
  different from the account's `assignmentRole`; one filled shift that week; one approved and one
  pending time-off request; a few personal documents (one with a `sign` action, one unopened from
  the last 14 days); pick-up requests and shift change requests in each status, including one
  swap in `pending_teammate` sent **to** the demo account.

## 3. Declining a swap

`POST /shift-change-requests/{id}/accept` lets the teammate accept a swap. How does the teammate
turn one down? Add `POST /shift-change-requests/{id}/decline`, or confirm the teammate should
ignore it, and say whether it expires.

## Later

- Sign / acknowledge on personal documents (R59). No design yet.
