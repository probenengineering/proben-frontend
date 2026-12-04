# Command Center — backend to-do

**Updated 2026-12-04.** Only what the backend still needs to do.

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs` and
`/api/messaging/docs`. Errors use the shared shape (`statusCode`, `code`, `message`, `details`).
Checked against the API with `george.akande.goa@gmail.com`.

## Summary

| Priority | #   | What                                            | Blocks                                 |
| -------- | --- | ----------------------------------------------- | -------------------------------------- |
| P1       | M8  | Turn announcements on for the test organisation | Testing announcements                  |
| P1       | R1  | Seed: change requests and breaks                | Testing swaps and breaks               |
| P1       | Q1  | Notification wording says "Command Centre"      | QA PBA-31                              |
| P2       | M7  | Staff photos and online status                  | Photos and online dots on chat avatars |
| P2       | Q2  | Search: direct-chat participants in results     | Extra requests per DM result (PBA-35)  |
| P2       | Q3  | Directory search: which fields `q` matches      | New chat picker results (PBA-16)       |
| Later    | R59 | Sign / acknowledge personal documents           | Nothing yet (no design)                |

---

## P1

### M8. Turn announcements on for the test organisation

`GET /api/messaging/settings` returns `"announcementsEnabled": false`, so `POST /announcements`
fails with "Announcements are not enabled for your organisation". There's no API to change it.
Please switch it on so we can test posting announcements and the announcement cards.

### R1. Seed: change requests and breaks

The 2 December handover says these exist "after the seed has been re-run on this build". On
3 December they were still missing for `george.akande.goa@gmail.com`:

- `GET /shift-change-requests` returns `{ "items": [], "total": 0 }`: no change requests in any
  status (`pending_teammate`, `pending`, `approved`, `declined`, `cancelled`) and no swap in
  `pending_teammate` sent **to** the account.
- The three completed records in `GET /attendance/history` (1 November to 3 December) all have an
  empty `breaks` list.

Please re-run the seed on this build, or tell us whether it only covers the `@demo.proben.test`
staff accounts and which one to use.

### Q1. Notification wording says "Command Centre"

From the 3 December QA report (PBA-31). Task notifications in `GET /api/notifications/inbox` have
the body "Open Command Centre to view the update". There's no "Command Centre" in the app, so
staff don't know where to go. Please change the body to say what happened and where, e.g. "Ada
assigned you "Fire drill" · due 10 Dec". The app already links "View task" to the task itself
using `destination.id`, so please keep `destination: { type: "task", id: <taskId> }` set.

## P2

### Q2. Search: direct-chat participants in results

`GET /api/messaging/search` returns direct conversations with no name and no participants. To
show "Ada Okafor" instead of "Direct message", the app now fetches each direct chat in the results
separately. Please return the other participant (`staffId`, `name`) on direct conversations in
search results.

### Q3. Directory search: which fields `q` matches

`GET /api/identity/directory?q=Elm` returned staff from Willow Court and Oak House (QA PBA-16).
The app now filters the results itself to name, job title, role and home, but only within the
first 20 the API returns. Please tell us which fields `q` matches. Ideally it would match name,
job title, role and home name only.

### M7. Staff photos and online status

Direct-chat and member avatars in the inbox, the conversation header and the dashboard's Messages
dock (Figma 143:48316) show a profile photo and a green (online) or grey (offline) dot. The staff
lookup (`POST /api/identity/directory/lookup`) returns no photo URL, and there's no presence
endpoint, so the app shows initials on a colour and no dot. Please add `avatarUrl` to the lookup
and a way to read who's online (e.g. `GET /presence?staffIds=…` plus a realtime event when it
changes).

## Later

### R59. Sign / acknowledge personal documents

`action.type` (`sign` / `acknowledge`) is returned but there's no route to sign or acknowledge yet.
The app shows the due date only. No design yet.
