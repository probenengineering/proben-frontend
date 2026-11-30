import { dayKey, formatDay, formatTime } from "./command-center/time";
import type { ApiAttendance, ApiShift } from "./command-center/types";
import { formatDuration } from "./shift-clock/format";

// One of today's shifts for the View shift drawer (Figma 126:26560), mapped on the server from
// GET /shifts and today's GET /attendance/history. Labels use the home's zone. Live values
// (starts in, worked so far) come from the clock on the client (shift-drawer-view.ts).

/** A saved attendance record for the shift. */
export interface ShiftRecord {
  /** The attendance record (Report an issue). */
  id: string;
  clockedInAt: number;
  clockedOutAt: number | null;
  locationVerified: boolean;
  breakMs: number;
  workedMs: number;
  /** Each break's start and end (older records: none). */
  breaks: { start: number; end: number | null }[];
}

export interface ShiftDetail {
  id: string;
  homeId: string;
  homeName: string;
  /** "Shift · Oakridge Group Home". */
  title: string;
  /** "Thu, 25 Oct · 8:00 AM – 4:00 PM · 8 hours". */
  when: string;
  /** "Thu, 25 Oct · 8:00 AM – 4:00 PM · Oakridge Group Home" (Request a shift change). */
  summary: string;
  startsAt: number;
  endsAt: number;
  timeZone: string;
  /** Your role on the shift. */
  role?: string;
  breakMinutes: number;
  /** "30 min · paid". */
  breakPaid: boolean;
  /** "Shift lead: Grace Okafor" (the home manager). */
  shiftLead?: string;
  /** Earliest clock-in (epoch ms); null when the API doesn't say. */
  clockInFrom: number | null;
  /** "123 Oakridge Ave, Madison". */
  address?: string;
  /** Google Maps directions to the home. */
  directionsUrl?: string;
  /** The shift's description, shown as Handover notes. */
  notes?: string;
  record?: ShiftRecord;
}

/** "Thu, 25 Oct" for a day key. */
export const dayLabel = (key: string) =>
  `${formatDay(key, { weekday: "short" })}, ${formatDay(key, { day: "numeric" })} ${formatDay(key, { month: "short" })}`;

/** "8 hours", or "7h 30m" when it isn't whole hours. */
export function lengthLabel(ms: number) {
  const minutes = Math.round(ms / 60_000);
  if (minutes % 60) return formatDuration(minutes * 60_000);
  const hours = minutes / 60;
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

function toRecord(item: ApiAttendance): ShiftRecord | undefined {
  const a = item.attendance;
  if (!a) return undefined;
  const clockedInAt = Date.parse(a.clockedInAt);
  const clockedOutAt = a.clockedOutAt ? Date.parse(a.clockedOutAt) : null;
  const breakMs = (item.breakSeconds ?? a.breakSeconds ?? 0) * 1000;
  const workedMs =
    item.workedSeconds !== undefined
      ? item.workedSeconds * 1000
      : Math.max(0, (clockedOutAt ?? clockedInAt) - clockedInAt - breakMs);
  return {
    id: a.id,
    clockedInAt,
    clockedOutAt,
    locationVerified: !!a.locationVerified,
    breakMs,
    workedMs,
    breaks: (a.breaks ?? []).map((b) => ({
      start: Date.parse(b.startedAt),
      end: b.endedAt ? Date.parse(b.endedAt) : null,
    })),
  };
}

export function toShiftDetail(shift: ApiShift, tz: string, history: ApiAttendance[]): ShiftDetail {
  const d = shift.home?.details;
  const zone = d?.timezone ?? tz;
  const key = dayKey(shift.startsAt, zone);
  const day = dayLabel(key);
  const time = `${formatTime(shift.startsAt, zone)} – ${formatTime(shift.endsAt, zone)}`;
  const startsAt = Date.parse(shift.startsAt);
  const endsAt = Date.parse(shift.endsAt);
  const homeName = shift.home?.name ?? shift.title;
  const street = d?.address?.trim();
  const city = d?.city?.trim();
  const address =
    street && city && !street.includes(city) ? `${street}, ${city}` : street || city || undefined;
  const destination =
    d?.latitude !== undefined && d?.longitude !== undefined
      ? `${d.latitude},${d.longitude}`
      : address;
  const item = history.find((h) => h.attendance?.shiftId === shift.id);

  return {
    id: shift.id,
    homeId: shift.homeId,
    homeName,
    title: `Shift · ${homeName}`,
    when: `${day} · ${time} · ${lengthLabel(endsAt - startsAt)}`,
    summary: `${day} · ${time} · ${homeName}`,
    startsAt,
    endsAt,
    timeZone: zone,
    role: shift.role || shift.home?.assignmentRole || undefined,
    breakMinutes: shift.breakMinutes ?? 0,
    breakPaid: shift.breakPaid === true,
    shiftLead: shift.shiftLeadName?.trim() || undefined,
    clockInFrom: shift.clockInFrom ? Date.parse(shift.clockInFrom) : null,
    address,
    directionsUrl: destination
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
      : undefined,
    notes: shift.description?.trim() || undefined,
    record: item ? toRecord(item) : undefined,
  };
}
