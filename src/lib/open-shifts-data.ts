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
import type { PickupRequest } from "./pickup-requests";
import type { ApiTimeOff } from "./time-off";

// Open shifts for the next 7 days ("This week", GET /shifts/open), plus what you're already
// booked for (your shifts and approved time off) for the drawer's "No conflict" check. Those two
// are best effort: the API checks clashes again when you pick a shift up.

export interface OpenShiftsData {
  shifts: OpenShift[];
  busy: BusyTime[];
  /** Your pick-up requests; null until the API has them (docs/command-center.md R60). */
  requests: PickupRequest[] | null;
  /** Set when the list couldn't load. */
  error?: string;
}

const DAY = 24 * 60 * 60_000;

export async function loadOpenShifts(): Promise<OpenShiftsData> {
  const now = await requestTime();
  try {
    const tz = await getTimezone();
    const [open, mine, timeOff] = await Promise.all([
      listOpenShifts({ from: now, to: now + 7 * DAY }),
      // A day either side: a shift of yours that starts earlier can still overlap.
      listShifts({ from: now - DAY, to: now + 8 * DAY }).catch(() => null),
      commandCenter<Page<ApiTimeOff>>("/time-off?limit=100").catch(() => null),
    ]);
    const shifts = open.items
      .filter((s) => s.status !== "cancelled")
      .map((s) => toOpenShift(s, tz))
      .sort((a, b) => a.startsAt - b.startsAt);
    const busy = [
      ...(mine?.items ?? [])
        .filter((s) => s.status !== "cancelled" && s.isMine !== false)
        .map((s) => shiftBusy(s, tz)),
      ...(timeOff?.items ?? []).filter((t) => t.status === "approved").map(timeOffBusy),
    ];
    return { shifts, busy, requests: null };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    return { shifts: [], busy: [], requests: null, error: errorMessage(error) };
  }
}
