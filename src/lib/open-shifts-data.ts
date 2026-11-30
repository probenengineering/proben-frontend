import "server-only";

import { ApiError, errorMessage } from "@/lib/auth/api";
import { sessionEnded } from "@/lib/auth/session";
import {
  commandCenter,
  getTimezone,
  listOpenShifts,
  listShifts,
  requestTime,
} from "@/lib/command-center/api";
import type { Page } from "@/lib/command-center/types";

import { type BusyTime, type OpenShift, shiftBusy, timeOffBusy, toOpenShift } from "./open-shifts";
import { type ApiPickupRequest, type PickupRequest, toPickupRequest } from "./pickup-requests";
import type { ApiTimeOff } from "./time-off";

// Open and filled shifts for the next 7 days ("This week", GET /shifts/open?include=filled), your
// pick-up requests (GET /shift-pickup-requests), and what you're already booked for (your shifts
// and approved time off) for the drawer's "No conflict" check. The last three are best effort:
// the API checks clashes again when you send a request. A shift with a pending request of yours
// shows as Pending.

export interface OpenShiftsData {
  shifts: OpenShift[];
  busy: BusyTime[];
  /** Your pick-up requests, newest first; null when they couldn't load (hides the View pill). */
  requests: PickupRequest[] | null;
  /** Set when the list couldn't load. */
  error?: string;
}

const DAY = 24 * 60 * 60_000;

export async function loadOpenShifts(): Promise<OpenShiftsData> {
  const now = await requestTime();
  try {
    const tz = await getTimezone();
    const [open, mine, timeOff, asked] = await Promise.all([
      listOpenShifts({ from: now, to: now + 7 * DAY }, true),
      // A day either side: a shift of yours that starts earlier can still overlap.
      listShifts({ from: now - DAY, to: now + 8 * DAY }).catch(() => null),
      commandCenter<Page<ApiTimeOff>>("/time-off?limit=100").catch(() => null),
      commandCenter<Page<ApiPickupRequest>>("/shift-pickup-requests?limit=100").catch(() => null),
    ]);
    const requests = asked
      ? asked.items
          .filter((r) => r.shift)
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
          .map((r) => toPickupRequest(r, tz))
      : null;
    const pending = new Set(
      requests?.filter((r) => r.status === "pending").map((r) => r.shift.id) ?? [],
    );
    const shifts = open.items
      .filter((s) => s.status !== "cancelled")
      .map((s) => toOpenShift(s, tz))
      .map((s) =>
        s.status === "available" && pending.has(s.id) ? { ...s, status: "requested" as const } : s,
      )
      .sort((a, b) => a.startsAt - b.startsAt);
    const busy = [
      ...(mine?.items ?? [])
        .filter((s) => s.status !== "cancelled" && s.isMine !== false)
        .map((s) => shiftBusy(s, tz)),
      ...(timeOff?.items ?? []).filter((t) => t.status === "approved").map(timeOffBusy),
    ];
    return { shifts, busy, requests };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    return { shifts: [], busy: [], requests: null, error: errorMessage(error) };
  }
}
