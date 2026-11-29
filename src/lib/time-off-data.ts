import "server-only";

import { ApiError, errorMessage } from "@/lib/auth/api";
import { sessionEnded } from "@/lib/auth/session";
import { commandCenter, getTimezone, requestTime } from "@/lib/command-center/api";
import { dayKey } from "@/lib/command-center/time";
import type { Page } from "@/lib/command-center/types";

import { type ApiTimeOff, type TimeOffRequest, toTimeOffRequest } from "./time-off";

// Your time-off requests for the Time off & shift changes pages (GET /time-off, up to 100; the
// list filters, sorts and counts them on the client). Days are read in the home's zone.

export interface TimeOffData {
  requests: TimeOffRequest[];
  /** "2026-11-29" in the home's zone (the form refuses earlier start dates). */
  today: string;
  /** Set when the list couldn't load. */
  error?: string;
}

export async function loadTimeOff(): Promise<TimeOffData> {
  const now = await requestTime();
  const tz = await getTimezone();
  const today = dayKey(now, tz);
  try {
    const page = await commandCenter<Page<ApiTimeOff>>("/time-off?limit=100");
    return { requests: page.items.map((t) => toTimeOffRequest(t, tz)), today };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    return { requests: [], today, error: errorMessage(error) };
  }
}
