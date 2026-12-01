# Command Center — backend to-do

**Updated 2026-12-01.** Only what the backend still needs to do. Shipped items are removed
(answered in `command-center-2026-11-29-frontend.md`).

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs`. Errors use the shared
shape (`statusCode`, `code`, `message`, `details`).

Retested on 1 December with the account `george.akande.goa@gmail.com`. Fixed since 30 November
and removed from this list:

- B1 `GET /shifts/open` returns 200 (available, filled and pending items show on Open shifts).
- B2 `GET /overview` returns 200 (Home shows today's shift and open shifts).
- B3 `POST /time-off` with `attachmentIds` returns the request at the top level. The app's
  `"0"` workaround is removed.
- Q1 `POST /shift-change-requests/{id}/decline` added; swaps don't expire.
- R1 (mostly): upcoming shifts, open and filled shifts, a pending pick-up, a confirmed pick-up,
  a home colleague, personal documents (sign, acknowledge, new) and an approved time-off request
  are now seeded.

## Summary

| Priority | #   | What                               | Blocks                                  |
| -------- | --- | ---------------------------------- | --------------------------------------- |
| P1       | R1  | Remaining seed data (see below)    | Testing swaps, breaks, manager features |

---

## P1: to do

### R1. Remaining seed data

Still needed for `george.akande.goa@gmail.com`. The first two can't be checked from the app yet
(it doesn't list incoming swaps), so they may already exist; please confirm:

- A swap in `pending_teammate` sent **to** the account (to test accept / decline).
- Shift change requests in each status (`pending_teammate`, `pending`, `approved`, `declined`,
  `cancelled`).
- A completed attendance record with break start and end times (`breaks`).
- One personal document already viewed (all three seeded ones are unopened).
- A second account with provider-wide `org.manage` (Add task, manual clock-in review).

## Later

- Sign / acknowledge on personal documents (R59). No design yet.
