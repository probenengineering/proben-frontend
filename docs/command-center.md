# Command Center — backend to-do

**Updated 2026-11-29.** Only what the backend still needs to do. Shipped items are removed.

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs`, `/api/identity/docs`,
`/api/messaging/docs`, `/api/notifications/docs`, `/api/files/docs`.

Conventions: times on the wire are ISO 8601 UTC, the server clock is the source of truth, and
errors use the shared shape (`statusCode`, `code`, `message`, `details`).

## Summary

| Priority | #   | What                                                   | Kind                 |
| -------- | --- | ------------------------------------------------------ | -------------------- |
| P1       | R15 | Sign-in for the demo accounts                          | Change               |
| P1       | R1  | Finish the seed data                                   | Data                 |
| P2       | R60 | Open shift pick-ups: approval, filled shifts, roles    | Decide, then build   |
| P2       | R59 | Personal documents                                     | New endpoints        |
| P2       | R50 | Shift change requests                                  | New endpoints        |
| P2       | R55 | Leave types on time off                                | New field + endpoint |
| P2       | R56 | Optional reason on time off                            | Change               |
| P2       | R57 | Attachments on time off                                | New field + purpose  |
| P2       | R51 | Report an issue on a shift                             | New endpoint         |
| P2       | R46 | Sender on search messages                              | New fields           |
| P2       | R47 | Directory schemas in Swagger                           | Docs                 |
| P3       | R52 | More shift details (lead, paid break, clock-in, notes) | New fields + answer  |
| P3       | R53 | Staff on a given shift                                 | New endpoint         |
| P3       | R54 | Break start and end times                              | New fields           |
| P3       | R58 | Time-off review details                                | New fields + answer  |
| P3       | R44 | Status after a rejected manual clock-in                | Answer               |
| P3       | R45 | File scan timing                                       | Answer               |
| P3       | R48 | `types` query format on conversations                  | Answer               |
| P3       | R49 | Personal permissions from a home-scoped role           | Answer               |

---

## P1: blocking testing

### R15. Sign-in for the `@demo.proben.test` accounts

Every login needs an emailed code and those inboxes don't exist, so nobody can sign in to the
accounts that have seed data.

- Accept a fixed code (e.g. `000000`) for `@demo.proben.test` in non-production, **or** send the
  codes somewhere the team can read.

### R1. Seed data

Personal fixtures are live. Still needed:

- Deploy and rerun the updated seed batch so each fixture home has a colleague (Team tab) and a
  colleague coverage shift.
- A second account with provider-wide `org.manage` (Add task, manual clock-in review).
- Make sure the fixtures include: 2 open shifts in the next 7 days at the fixture homes, one with
  a role different from the account's `assignmentRole`; one approved and one pending time-off
  request; and, once R59 and R60 exist, a few documents and pick-up requests in each status.

---

## P2: to build

### R60. Open shift pick-ups

The design treats picking up an open shift as a **request a manager approves**: a Pending status,
"Your request goes to {manager} for approval", "pending requests" and "confirmed pickups" counts,
and a My requests list with Cancel request. `POST /shifts/{id}/pickup` books the shift straight
away. The app books straight away until this is decided.

1. **Decide with product:** manager approval, or instant booking.
2. **If approval:**
   - `POST /shifts/{id}/pickup-requests`: create a pending request. The response includes the
     reviewing manager's name. Same 409 `COMMAND_CENTER_CONFLICT` reasons as `/pickup` today
     (`SHIFT_TAKEN`, `SHIFT_CANCELLED`, `SHIFT_STARTED`, `SHIFT_OVERLAP`, `TIME_OFF`).
   - `GET /shift-pickup-requests`: your requests. Each item:
     ```json
     {
       "id": "uuid",
       "status": "pending | approved | declined | cancelled",
       "createdAt": "ISO",
       "reviewedAt": "ISO or null",
       "feedback": "the manager's note when declining, or null",
       "shift": "same shape as a GET /shifts/open item"
     }
     ```
   - `POST /shift-pickup-requests/{id}/cancel`: withdraw a pending request.
   - Approving a request books the shift.
3. **Either way:**
   - **Role check.** The app blocks a pick-up when the shift's `role` differs from the person's
     `home.assignmentRole`, but the API accepts it. Either refuse it in the API (a new conflict
     reason, e.g. `ROLE_MISMATCH`) or return an `eligibility` list on each open shift (e.g.
     `[{ "check": "role", "ok": false }]`), so the app and the API agree.
   - **Filled shifts.** The design lists this week's filled shifts, greyed out with a "Filled"
     status. `GET /shifts/open` returns only open ones. Add them (e.g. `?include=filled`, with
     `filled: true` on those items), or confirm they shouldn't be shown.
   - **Instructions and paid break:** see R52.

### R59. Personal documents

Staff have a My documents page (certificates, handbook, offer letter, tax and payroll forms). No
service has personal documents; the only documents endpoint is a home's resources.

- `GET /documents`: the signed-in person's documents. Each item:
  ```json
  {
    "id": "uuid",
    "name": "CPR certification card",
    "category": "Training | Policies | Employment | HR | …",
    "fileId": "uuid in the files service, readable by its owner",
    "contentType": "application/pdf",
    "sizeBytes": 421888,
    "createdAt": "ISO",
    "updatedAt": "ISO or null",
    "viewedAt": "ISO or null",
    "action": { "type": "sign | acknowledge", "dueAt": "ISO or null" }
  }
  ```
  `action` is null when nothing is needed. Unopened documents from the last 14 days show "New";
  `action` shows as "Sign by Dec 5" and counts as "needs action".
- `GET /documents/{id}`: one document, same shape.
- `POST /documents/{id}/viewed`: set `viewedAt` the first time it's opened.
- Later: the sign / acknowledge step (no design yet).

### R50. Shift change requests

The View shift drawer has "Request change": a type of change, a teammate and their shift to swap
with, and a reason. Afterwards a toast names the manager ("Shift change request sent to Grace
Okafor") with a View link.

- `POST /shifts/{id}/change-requests` with `type` (`swap | give_up | change_time`), `swapShiftId`
  (for swaps) and `reason`. The response includes the request `id` and the reviewing manager's
  name.
- A list endpoint for the person's change requests, with their `status`.
- Teammates' upcoming shift ids, to choose a swap (`GET /homes/{id}/team` gives only
  `nextShiftStartsAt`).
- Confirm the flow: the teammate accepts a swap before the manager reviews it.
- Confirm the three types: "Swap with a teammate", "Give up this shift", "Change the start or end
  time".

### R55. Leave types on time off

The Request time off form has a required Leave type (Vacation, Personal, Sick, "set by your
organization"), shown again in the list and drawer. `POST /time-off` takes only `startsAt`,
`endsAt` and `reason`, so the app currently puts the type at the start of the reason.

- Add `leaveType` to `POST /time-off` and to time-off responses.
- Add an endpoint for the organisation's leave types.

### R56. Optional reason on time off

The design marks Reason as optional; `POST /time-off` requires `reason`.

- Make `reason` optional.

### R57. Attachments on time off

The form has "Attach a supporting document" (PDF, JPG or PNG, up to 10 MB) and the drawer a
"Supporting documents" section.

- Add a `time_off_attachment` purpose to `/api/files`.
- Add `attachmentIds` to `POST /time-off`, and the attached files to time-off responses.

### R51. Report an issue on a shift

A completed shift has "Report an issue".

- Add `POST /attendance/{id}/issues` with a `message`, **or** confirm it should go through
  `POST /admin/attendance/{id}/corrections`.

### R46. Sender on search messages

`GET /search` `messages.data.items` has only `id`, `conversationId`, `body` and `sentAt`.

- Add `senderId`, `senderName`, and the conversation's `name` or `type`.

### R47. Directory schemas

`POST /api/identity/directory/lookup` (request and response) and
`GET /api/identity/directory/staff/{id}` (response) are `object {}` in Swagger.

- Document both schemas.

---

## P3: small additions and answers

### R52. More shift details

Missing from `GET /shifts`, `GET /shifts/{id}` and `GET /shifts/open`:

- the shift lead's name ("Shift lead: Grace Okafor");
- whether the break is paid, e.g. `breakPaid: true` ("30 min paid break");
- the earliest clock-in time ("You can clock in from 7:45 AM at the home").

And confirm: is `description` the shift's notes? The app shows it as "Handover notes" (View shift)
and "Instructions" (Open shifts). If those are different things, add separate fields.

### R53. Staff on a given shift

"Team on shift" lists the teammates working the same shift, with "role · until 5:00 PM".
`GET /homes/{id}/team` only says who is on shift right now.

- Add the staff on a given shift: people at the same home whose shifts overlap it, with role and
  end time (e.g. `GET /shifts/{id}/team`).

### R54. Break start and end times

A completed shift shows "Break: 30 min · 12:00 – 12:30 PM". Attendance has only `breakSeconds`
and the current `breakStartedAt`.

- Add each break's start and end to the attendance record.

### R58. Time-off review details

The request drawer shows a request number ("TO-1042"), "Waiting for Grace Okafor's review" and
"Declined by Grace Okafor · Aug 12". Responses have only `reviewedById`.

- Add a short request number, the reviewer's (or assigned manager's) name, and `reviewedAt`.
- Confirm how working days are counted. The app counts Monday to Friday; the design's sample
  shows Tue Dec 22 – Sat Dec 26 as 5 working days.

### R44. Status after a rejected manual clock-in

While a manual clock-in request waits, `GET /attendance` returns `pending_approval`.

- Confirm what it returns after a rejection. Expected: `not_clocked_in`, with
  `manualClockInRequest.status: "rejected"` and `feedback`.

### R45. File scan timing

`POST /api/files` returns `status: "pending_scan"`, and task submit needs clean files.

- How long do scans usually take?
- Does `POST /tasks/{id}/submit` return a specific `code` while a file is still being scanned?

### R48. `types` on `GET /api/messaging/conversations`

Swagger declares an array; the app sends one comma-separated value (`types=direct,group`).

- Confirm that's accepted, or say to send `types=direct&types=group`.

### R49. Personal permissions from a home-scoped role

`roles-and-permissions.md` §10 says `"*"` holds provider-wide and personal grants.

- When a role with personal permissions (e.g. `messaging.attachments.send`) is assigned for one
  home only, does the permission appear under `"*"`, under that home's id, or both?
