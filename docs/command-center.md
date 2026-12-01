# Command Center — backend to-do

**Updated 2026-12-01.** Only what the backend still needs to do. Shipped items are removed
(answered in `command-center-2026-11-29-frontend.md`).

API base: `https://api.probenapp.com`. Swagger: `/api/commandcenter/docs` (Messaging items M1–M6:
`/api/messaging/docs`). Errors use the shared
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

| Priority | #   | What                                     | Blocks                                         |
| -------- | --- | ---------------------------------------- | ---------------------------------------------- |
| P1       | R1  | Remaining seed data (see below)          | Testing swaps, breaks, manager features        |
| P1       | M1  | Group membership system messages         | "X added A, B and C" lines in group chats      |
| P1       | M2  | Set "only admins can post" on groups     | That switch in Create a group (managers)       |
| P2       | M3  | Confirm what a group's `homeId` does     | Wording of "Link to a group home"              |
| P2       | M4  | Group photo                              | "Add group photo" in Create a group            |
| P2       | M5  | Conversation id in `POST /announcements` | Nothing (the app makes an extra call today)    |
| P2       | M6  | Announcement title on chat messages      | Cards for announcements older than the last 50 |
| P2       | M7  | Staff photos and online status           | Photos and online dots on chat avatars         |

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

## Messaging: to do

Swagger: `/api/messaging/docs`.

### M1. Group membership system messages (P1)

Creating a group writes one system message, `system: { type: "group_created", name, actorId }`.
The design (Figma 137:37942) also shows "Alison Eyo added John Smith, Ozenua Oluwatobi and Lanre
Opasupo" under it, but no such message is sent on create. The `system` object is undocumented
(`additionalProperties: true`). Please send and document events for members added, removed and
left, with the people involved, e.g. `{ type: "members_added", actorId, staffIds }`. The app
already shows `members_added` / `member_added`, `members_removed` / `member_removed` (with
`staffIds`), `member_left` and `group_renamed` (with `name`) when they arrive in that shape.

### M2. Set "only admins can post" on groups (P1)

The manager version of Create a group (Figma 137:38905) has an "Only admins can post" switch
("Members can read and react but not reply"). Conversations return `repliesEnabled`, but neither
`CreateGroupDto` (`POST /groups`) nor `UpdateGroupDto` (`PATCH /groups/{id}`) can set it. Please
accept `repliesEnabled` on both. The app hides the switch until then.

### M3. Confirm what a group's `homeId` does (P2)

"Link to a group home" says "Auto-add staff assigned to Maryland Home". The app sends the
manager's primary home as `homeId` on `POST /groups` when it's on. Please confirm whether a
linked group adds (and later removes) that home's staff by itself, or whether `homeId` only scopes
the group, so the wording can match.

### M4. Group photo (P2)

"Add group photo" (JPG or PNG, up to 5 MB) is in the design, but `CreateGroupDto` and
`UpdateGroupDto` have no photo field and `POST /api/files` has no group-photo `purpose`. Suggested:
a `group_avatar` purpose and an `avatarFileId` on both DTOs, returned on the conversation. The app
leaves the photo out until then.

### M5. Conversation id in the `POST /announcements` response (P2)

The response has `messageId` but not the announcement channel's conversation id, so after posting
the app calls `GET /messages/{messageId}` only to find where to go. Please add `conversationId`.

### M6. Announcement title on chat messages (P2)

Messages in an announcement channel carry the body but not the title or the announcement id. The
app matches them to `GET /announcements/sent` and `GET /announcements` (50 each) to show the card,
so older announcements show as plain messages. Please add `announcementId` and `title` (and the
acknowledgement counts for the sender) to messages in announcement channels.

### M7. Staff photos and online status (P2)

Chat avatars in the inbox, the conversation header and the dashboard's Messages dock (Figma
143:48316) show a profile photo and a green (online) or grey (offline) dot. The staff lookup the
app uses for names returns no photo URL, and there's no presence endpoint, so the app shows
initials on a colour and no dot. Please add a photo URL (`avatarUrl`) to the staff lookup and a way
to read who's online (e.g. `GET /presence?staffIds=…` plus a realtime event when it changes).

## Later

- Sign / acknowledge on personal documents (R59). No design yet.
