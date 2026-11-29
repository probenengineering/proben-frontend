import type { StatePillTone } from "@/components/atoms";

import { dayKey, formatDay, formatTime } from "./command-center/time";
import type { ApiShift } from "./command-center/types";
import { dayLabel, lengthLabel } from "./shift-detail";
import type { ApiTimeOff } from "./time-off";

// Open shifts at your homes (Staffer › Open shifts, Figma C1–C4 126:28840…126:29220), mapped on
// the server from GET /shifts/open. Times use the home's zone. Pure: the eligibility checks run on
// the client too, so a shift you've just picked up counts as a clash for the others.
//
// Picking up books the shift straight away (POST /shifts/{id}/pickup); Figma's manager-approval
// wording waits for an approval flow in the API (docs/command-center.md R60).

export type OpenShiftStatus = "available" | "picked";

/** Status pills: Available (Figma 126:28890) and Picked up (no frame; Figma's Pending is a request). */
export const OPEN_SHIFT_STATUS: Record<OpenShiftStatus, { label: string; tone: StatePillTone }> = {
  available: { label: "Available", tone: "success" },
  picked: { label: "Picked up", tone: "info" },
};

export interface OpenShift {
  id: string;
  homeId: string;
  homeName: string;
  /** "FRI". */
  weekday: string;
  /** "26". */
  day: string;
  /** "Fri, 26 Oct". */
  date: string;
  /** "7:00 AM – 3:00 PM". */
  time: string;
  /** "8 hours". */
  length: string;
  /** "Madison, WI". */
  place?: string;
  /** "123 Oakridge Ave, Madison, WI". */
  address?: string;
  /** The role the shift needs ("Direct Support Professional"). */
  role: string;
  /** "8 hours · 30 min break". */
  duration: string;
  /** The shift's description. */
  instructions?: string;
  startsAt: number;
  endsAt: number;
  status: OpenShiftStatus;
  /** Your role at the home matches the shift's; null = can't tell (no specific role on one). */
  roleMatches: boolean | null;
}

/** Time you're already booked: one of your shifts, or approved time off. */
export interface BusyTime {
  start: number;
  end: number;
  /** "Overlaps your shift at Lakeview Residence, 3:00 PM – 11:00 PM". */
  label: string;
}

export interface EligibilityCheck {
  ok: boolean;
  label: string;
}

/** The API's neutral role for shifts and assignments with none configured. */
const NEUTRAL_ROLE = "staff member";

const specific = (role?: string | null) => {
  const r = role?.trim();
  return r && r.toLowerCase() !== NEUTRAL_ROLE ? r : undefined;
};

export function toOpenShift(shift: ApiShift, tz: string): OpenShift {
  const d = shift.home?.details;
  const zone = d?.timezone ?? tz;
  const key = dayKey(shift.startsAt, zone);
  const startsAt = Date.parse(shift.startsAt);
  const endsAt = Date.parse(shift.endsAt);
  const length = lengthLabel(endsAt - startsAt);
  const breakMinutes = shift.breakMinutes ?? 0;
  const street = d?.address?.trim();
  const city = d?.city?.trim();
  const region = d?.region?.trim();
  const place = [city, region].filter(Boolean).join(", ") || undefined;
  const address =
    [street, street && city && street.includes(city) ? undefined : place]
      .filter(Boolean)
      .join(", ") || undefined;
  const role = shift.role?.trim() || "Staff member";
  const theirs = specific(role);
  const yours = specific(shift.home?.assignmentRole);
  return {
    id: shift.id,
    homeId: shift.homeId,
    homeName: shift.home?.name ?? shift.title,
    weekday: formatDay(key, { weekday: "short" }).toUpperCase(),
    day: formatDay(key, { day: "numeric" }),
    date: dayLabel(key),
    time: `${formatTime(shift.startsAt, zone)} – ${formatTime(shift.endsAt, zone)}`,
    length,
    place,
    address,
    role,
    duration: breakMinutes > 0 ? `${length} · ${breakMinutes} min break` : length,
    instructions: shift.description?.trim() || undefined,
    startsAt,
    endsAt,
    status: shift.isMine ? "picked" : "available",
    roleMatches: theirs && yours ? theirs.toLowerCase() === yours.toLowerCase() : null,
  };
}

/** "This shift conflicts with your 3:00 PM shift at Maryland Home" (Figma 126:29468). */
const conflicts = (home: string, start: string) =>
  `This shift conflicts with your ${start} shift at ${home}`;

/** One of your own shifts, for the "No conflict with your schedule" check. */
export function shiftBusy(shift: ApiShift, tz: string): BusyTime {
  const zone = shift.home?.details?.timezone ?? tz;
  return {
    start: Date.parse(shift.startsAt),
    end: Date.parse(shift.endsAt),
    label: conflicts(shift.home?.name ?? shift.title, formatTime(shift.startsAt, zone)),
  };
}

/** Approved time off (the API refuses pick-ups that clash with it). */
export const timeOffBusy = (t: ApiTimeOff): BusyTime => ({
  start: Date.parse(t.startsAt),
  end: Date.parse(t.endsAt),
  label: "This shift conflicts with your approved time off",
});

/** A shift you've just picked up on this page. */
export const pickedBusy = (s: OpenShift): BusyTime => ({
  start: s.startsAt,
  end: s.endsAt,
  label: conflicts(s.homeName, s.time.split(" – ")[0]),
});

/** The Filters pill's menu: None, then the listed shifts' homes and roles, A–Z. */
export function openShiftFilters(shifts: OpenShift[]) {
  const homes = [...new Map(shifts.map((s) => [s.homeId, s.homeName])).entries()];
  const roles = [...new Set(shifts.map((s) => s.role))];
  return [
    { id: "none", label: "None" },
    ...homes
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([id, name]) => ({ id: `home:${id}`, label: name, group: "Home" })),
    ...roles.sort().map((role) => ({ id: `role:${role}`, label: role, group: "Role" })),
  ];
}

/** The shift passes the filter ("none", "home:<id>", "role:<role>") and the search. */
export function matchesOpenShift(s: OpenShift, filter: string, query: string) {
  const q = query.trim().toLowerCase();
  return (
    (filter === "none" || filter === `home:${s.homeId}` || filter === `role:${s.role}`) &&
    (!q || [s.homeName, s.place, s.address].some((v) => v?.toLowerCase().includes(q)))
  );
}

/**
 * The drawer's Eligibility list (Figma 126:29077). Listed shifts are open and at your homes (the
 * API only returns those); the schedule check looks for a clash; the role check is left out
 * when either role is the API's neutral "Staff member".
 */
export function eligibility(s: OpenShift, busy: BusyTime[]): EligibilityCheck[] {
  const clash = busy.find((b) => b.start < s.endsAt && s.startsAt < b.end);
  const checks: EligibilityCheck[] = [
    { ok: true, label: "Shift is still available" },
    { ok: true, label: `You are assigned to ${s.homeName}` },
    clash
      ? { ok: false, label: clash.label }
      : { ok: true, label: "No conflict with your schedule" },
  ];
  if (s.roleMatches !== null) {
    checks.push({
      ok: s.roleMatches,
      label: `${s.roleMatches ? "Role matches" : "Role doesn’t match"}: ${s.role}`,
    });
  }
  return checks;
}

/** Every check is met: Pick up shift works (Figma C5 126:29327 disables it otherwise). */
export const isEligible = (checks: EligibilityCheck[]) => checks.every((c) => c.ok);
