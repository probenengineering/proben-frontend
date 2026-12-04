# Staff management: left for the backend

**Updated 2026-12-04.** API base: `https://api.probenapp.com`.

1. **Activity for invitations and cancelled tasks.** The end-to-end test found that `GET /staff/{id}/activity` records nothing when an invitation is sent or resent (`POST /staff/{id}/resend-invite`), or when a task is cancelled (`POST /admin/tasks/{id}/cancel`). Everything else (record created, homes, role, task assigned) appeared as expected. Add kinds such as `invitation_sent` and `task_cancelled`, or confirm these are left out on purpose.

2. **Set a home's staff in one call (QA PBA-66).** Home assignments › Manage needs to edit the staff of one home. Today the only write is `PUT /staff/{id}/homes`, which replaces one person's homes, so changing a home's team would take one request per person. Please add a per-home endpoint, e.g. `PUT /homes/{id}/staff` with `{ staffIds: [...] }`. The screen is also waiting on a Figma frame.
