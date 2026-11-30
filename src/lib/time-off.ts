import type { StatePillTone } from "@/components/atoms";

import { addDays, dayKey, formatDay, startOfDay } from "./command-center/time";

// Time off requests (Staffer › Time off & shift changes, Figma 126:27288…126:28256), mapped from
// Command Center's GET /time-off. Pure, for the server loader and the client screens alike.
//
// The leave type is its own field (choices from GET /leave-types). Requests made before that kept
// it at the start of the reason ("Vacation — Family holiday travel."), which is still read back.
// Days are calendar dates in the home's zone: a request runs from the start of its first day to
// the start of the day after its last (an end at 23:59 reads the same). Working days are counted
// here, Monday to Friday (the API doesn't count them).

export type TimeOffStatus = "pending" | "approved" | "declined" | "cancelled";

/** The API's defaults until an administrator sets the organisation's own (GET /leave-types). */
export const LEAVE_TYPES = ["Vacation", "Personal", "Sick"];
/** A leave type's label ("Vacation"). */
export type LeaveType = string;

export interface ApiTimeOffAttachment {
  id: string;
  name: string;
  contentType?: string;
  sizeBytes?: number;
  /** "/api/files/{id}/content" (authenticated). */
  contentPath?: string;
}

export interface ApiTimeOff {
  id: string;
  staffId: string;
  startsAt: string;
  endsAt: string;
  leaveType?: string | null;
  /** "TO-1042". */
  requestNumber?: string | null;
  reason?: string | null;
  status: TimeOffStatus;
  attachmentIds?: string[];
  attachments?: ApiTimeOffAttachment[];
  /** Who reviews it ("Waiting for Grace Okafor's review"). */
  reviewingManagerName?: string | null;
  reviewedById?: string | null;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  feedback?: string | null;
  createdAt: string;
}

export interface TimeOffAttachment {
  id: string;
  name: string;
  /** Bytes. */
  size?: number;
}

export interface TimeOffRequest {
  id: string;
  status: TimeOffStatus;
  /** Null for an old request without one. */
  leaveType: LeaveType | null;
  /** "TO-1042". */
  requestNumber: string | null;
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
  attachments: TimeOffAttachment[];
  /** The manager who reviews (pending) or reviewed it. */
  managerName: string | null;
  /** "2026-08-12", when reviewed. */
  reviewed: string | null;
}

const SEP = " — ";

export const TIME_OFF_STATUS: Record<TimeOffStatus, { label: string; tone: StatePillTone }> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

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
  const typed = t.leaveType?.trim();
  const { leaveType, reason } = typed
    ? { leaveType: typed, reason: t.reason?.trim() ?? "" }
    : decodeReason(t.reason ?? "");
  return {
    id: t.id,
    status: t.status,
    leaveType,
    requestNumber: t.requestNumber?.trim() || null,
    reason,
    start,
    end,
    submitted: dayKey(t.createdAt, timeZone),
    createdAt: Date.parse(t.createdAt),
    workingDays: workingDays(start, end),
    feedback: t.feedback?.trim() || null,
    attachments: (t.attachments ?? []).map((a) => ({ id: a.id, name: a.name, size: a.sizeBytes })),
    managerName: (t.reviewedByName ?? t.reviewingManagerName)?.trim() || null,
    reviewed: t.reviewedAt ? dayKey(t.reviewedAt, timeZone) : null,
  };
}

/** A pending or approved request sharing a day with start–end (the API refuses those). */
export function overlapping(requests: TimeOffRequest[], start: string, end: string) {
  return requests.find(
    (r) => (r.status === "pending" || r.status === "approved") && r.start <= end && start <= r.end,
  );
}
