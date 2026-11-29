import type { StatePillTone } from "@/components/atoms";

import { addDays, dayKey, formatDay, startOfDay } from "./command-center/time";

// Time off requests (Staffer › Time off & shift changes, Figma 126:27288…126:28256), mapped from
// Command Center's GET /time-off. Pure, for the server loader and the client screens alike.
//
// The API has no leave type yet (docs/command-center.md), so the form stores it at the start of
// the reason ("Vacation — Family holiday travel.") and the list reads it back. Days are calendar
// dates in the home's zone: a request runs from the start of its first day to the start of the day
// after its last (an end at 23:59 reads the same).

export type TimeOffStatus = "pending" | "approved" | "declined" | "cancelled";

export const LEAVE_TYPES = ["Vacation", "Personal", "Sick"] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];

export interface ApiTimeOff {
  id: string;
  staffId: string;
  startsAt: string;
  endsAt: string;
  reason: string;
  status: TimeOffStatus;
  reviewedById?: string | null;
  feedback?: string | null;
  createdAt: string;
}

export interface TimeOffRequest {
  id: string;
  status: TimeOffStatus;
  /** Null when the reason doesn't start with a known type (made elsewhere). */
  leaveType: LeaveType | null;
  /** The reason without the leave type; "" when none was given. */
  reason: string;
  /** "2026-12-22" (first and last day, inclusive). */
  start: string;
  end: string;
  /** "2026-11-20". */
  submitted: string;
  /** Epoch ms, for sorting by most recent. */
  createdAt: number;
  workingDays: number;
  feedback: string | null;
}

const SEP = " — ";

export const TIME_OFF_STATUS: Record<TimeOffStatus, { label: string; tone: StatePillTone }> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

/** The reason sent to the API: "Vacation — Family holiday travel." (or just "Vacation"). */
export function encodeReason(type: LeaveType, reason: string) {
  const text = reason.trim();
  return text ? `${type}${SEP}${text}` : type;
}

export function decodeReason(raw: string): { leaveType: LeaveType | null; reason: string } {
  const text = raw.trim();
  for (const type of LEAVE_TYPES) {
    if (text === type) return { leaveType: type, reason: "" };
    if (text.startsWith(`${type}${SEP}`)) {
      return { leaveType: type, reason: text.slice(type.length + SEP.length).trim() };
    }
  }
  return { leaveType: null, reason: text };
}

/** Monday to Friday between two days, inclusive (0 when the end is before the start). */
export function workingDays(start: string, end: string) {
  let count = 0;
  for (let day = start; day <= end; day = addDays(day, 1)) {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    if (weekday !== 0 && weekday !== 6) count++;
  }
  return count;
}

export const daysLabel = (n: number, unit = "working day") => `${n} ${unit}${n === 1 ? "" : "s"}`;

/** "Dec 22, 2026". */
export const shortDate = (key: string) =>
  formatDay(key, { month: "short", day: "numeric", year: "numeric" });

/** "Tue, Dec 22, 2026". */
export const longDate = (key: string) =>
  formatDay(key, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

/** "Dec 22 – 26", "Dec 30 – Jan 2", or "Nov 7" for one day. */
export function dateRange(start: string, end: string) {
  const month = (key: string) => formatDay(key, { month: "short" });
  const day = (key: string) => formatDay(key, { day: "numeric" });
  if (start === end) return `${month(start)} ${day(start)}`;
  const to = month(start) === month(end) ? day(end) : `${month(end)} ${day(end)}`;
  return `${month(start)} ${day(start)} – ${to}`;
}

/** "Dec 22 – Dec 26, 2026" (overlap warning, Figma 126:27520), or "Nov 7, 2026" for one day. */
export function fullRange(start: string, end: string) {
  if (start === end) return shortDate(start);
  return `${formatDay(start, { month: "short", day: "numeric" })} – ${shortDate(end)}`;
}

/** The request's days as instants for POST /time-off. */
export function toInstants(start: string, end: string, timeZone: string) {
  return {
    startsAt: new Date(startOfDay(start, timeZone)).toISOString(),
    endsAt: new Date(startOfDay(addDays(end, 1), timeZone)).toISOString(),
  };
}

export function toTimeOffRequest(t: ApiTimeOff, timeZone: string): TimeOffRequest {
  const start = dayKey(t.startsAt, timeZone);
  // The last day is the one before the end instant (an exclusive end, or 23:59 of that day).
  const last = dayKey(Date.parse(t.endsAt) - 1, timeZone);
  const end = last < start ? start : last;
  const { leaveType, reason } = decodeReason(t.reason ?? "");
  return {
    id: t.id,
    status: t.status,
    leaveType,
    reason,
    start,
    end,
    submitted: dayKey(t.createdAt, timeZone),
    createdAt: Date.parse(t.createdAt),
    workingDays: workingDays(start, end),
    feedback: t.feedback?.trim() || null,
  };
}

/** A pending or approved request sharing a day with start–end (the API refuses those). */
export function overlapping(requests: TimeOffRequest[], start: string, end: string) {
  return requests.find(
    (r) => (r.status === "pending" || r.status === "approved") && r.start <= end && start <= r.end,
  );
}
