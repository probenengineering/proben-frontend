import "server-only";

import { ApiError, errorMessage } from "@/lib/auth/api";
import { sessionEnded } from "@/lib/auth/session";
import { commandCenter, getTimezone, requestTime } from "@/lib/command-center/api";
import { dayKey } from "@/lib/command-center/time";
import type { Page } from "@/lib/command-center/types";

import { type ApiTimeOff, LEAVE_TYPES, type TimeOffRequest, toTimeOffRequest } from "./time-off";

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

type RawLeaveType = string | { key?: unknown; label?: unknown; name?: unknown };

/**
 * The organisation's leave types for the form (GET /leave-types), as labels. The shape isn't in
 * Swagger yet, so plain strings and { label | name | key } items are both read, bare or under
 * `items`. Falls back to the API's defaults (Vacation, Personal, Sick).
 */
export async function loadLeaveTypes(): Promise<string[]> {
  const data = await commandCenter<RawLeaveType[] | { items?: RawLeaveType[] }>(
    "/leave-types",
  ).catch(() => null);
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  const labels = items.flatMap((t) => {
    const v = typeof t === "string" ? t : (t?.label ?? t?.name ?? t?.key);
    return typeof v === "string" && v.trim() ? [v.trim()] : [];
  });
  return labels.length ? [...new Set(labels)] : LEAVE_TYPES;
}
