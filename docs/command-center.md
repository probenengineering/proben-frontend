# Command Center — backend to-do

**Updated 2026-12-03.** Only what the backend still needs to do.

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs` and
`/api/messaging/docs`. Errors use the shared shape (`statusCode`, `code`, `message`, `details`).
Checked against the API with `george.akande.goa@gmail.com`.

## Summary

| Priority | #   | What                                            | Blocks                                 |
| -------- | --- | ----------------------------------------------- | -------------------------------------- |
| P1       | M8  | Turn announcements on for the test organisation | Testing announcements                  |
| P1       | R1  | Seed: change requests and breaks                | Testing swaps and breaks               |
| P2       | M7  | Staff photos and online status                  | Photos and online dots on chat avatars |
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

## P2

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
