import type { StatePillTone } from "@/components/atoms";

import { formatTime } from "./command-center/time";
import { deriveTotals } from "./shift-clock/derive";
import { formatDuration, formatMinutes } from "./shift-clock/format";
import type { ScheduledShift, ShiftClock } from "./shift-clock/types";
import type { ShiftDetail } from "./shift-detail";

// What the View shift drawer shows (Figma 10.1 upcoming 126:26560, 10.2 in progress 126:26722,
// 10.3 completed 126:26884). The shift the "My time" clock runs on uses the live clock; other
// shifts use their saved attendance record. No Figma frame: on break (as in progress, "On break"
// pill, End break) and a shift that ended without a clock-in ("Ended", grey note).

export type ShiftDrawerAction =
  "request" | "clock-in" | "break" | "end-break" | "break-used" | "clock-out" | "report" | "done";

export interface ShiftDrawerView {
  pill: { label: string; tone: StatePillTone };
  note: { tone: "info" | "success" | "neutral"; text: string };
  rows: { label: string; value: string; directionsUrl?: string }[];
  /** Show "Team on shift" (only while working: the team list says who's on shift now). */
  team: boolean;
  actions: ShiftDrawerAction[];
}

export interface ShiftDrawerInput {
  detail: ShiftDetail;
  /** The live clock when this is the clock's shift. */
  live: { clock: ShiftClock; shift: ScheduledShift } | null;
  now: number;
}

const minutes = (ms: number) => formatMinutes(Math.ceil(ms / 60_000));

export function buildShiftDrawerView({ detail, live, now }: ShiftDrawerInput): ShiftDrawerView {
  const time = (ms: number) => formatTime(ms, detail.timeZone);
  const status = live?.clock.status;
  const allowance = detail.breakMinutes ? formatMinutes(detail.breakMinutes) : "No break";
  const address = detail.address
    ? [{ label: "Address", value: detail.address, directionsUrl: detail.directionsUrl }]
    : [];
  const verified = live?.clock.locationVerified ?? detail.record?.locationVerified;
  const clockedIn = (at: number) => ({
    label: "Clocked in",
    value: verified ? `${time(at)} · location verified` : time(at),
  });

  // 10.2 In progress (and on break).
  if (live && (status === "clocked_in" || status === "on_break") && live.clock.clockedInAt) {
    const t = deriveTotals(live.clock, live.shift, now);
    const onBreak = status === "on_break";
    const breakValue = onBreak
      ? t.breakLeftMs
        ? `On break · ${minutes(t.breakLeftMs)} left`
        : "On break · allowance used"
      : t.breakUsedMs
        ? `Taken · ${minutes(t.breakUsedMs)}`
        : `${allowance} · not taken yet`;
    const over = t.overtimeMs >= 60_000;
    return {
      pill: onBreak
        ? { label: "On break", tone: "warning" }
        : { label: "In progress", tone: "info" },
      note: {
        tone: "success",
        text: onBreak
          ? "You’re on break. Your work timer is paused."
          : over
            ? `You’re ${minutes(t.overtimeMs)} past your scheduled end time.`
            : `${formatDuration(t.shiftLeftMs)} left in this shift.`,
      },
      rows: [
        clockedIn(live.clock.clockedInAt),
        { label: "Worked so far", value: formatDuration(t.workedMs) },
        { label: "Break", value: breakValue },
        ...address,
      ],
      team: true,
      actions: [onBreak ? "end-break" : t.breakAllowanceUsed ? "break-used" : "break", "clock-out"],
    };
  }

  // 10.3 Completed: from the live clock just clocked out of, else the saved record.
  const done =
    live && status === "completed" && live.clock.clockedInAt
      ? {
          clockedInAt: live.clock.clockedInAt,
          clockedOutAt: live.clock.clockedOutAt,
          breakMs: live.clock.breakMs,
          workedMs: deriveTotals(live.clock, live.shift, now).workedMs,
        }
      : detail.record?.clockedOutAt
        ? detail.record
        : null;
  if (done) {
    return {
      pill: { label: "Completed", tone: "success" },
      note: { tone: "success", text: "Shift complete. Your hours are sent for approval." },
      rows: [
        clockedIn(done.clockedInAt),
        { label: "Clocked out", value: done.clockedOutAt ? time(done.clockedOutAt) : "—" },
        { label: "Break", value: done.breakMs ? `Taken · ${minutes(done.breakMs)}` : "None taken" },
        { label: "Total worked", value: formatDuration(done.workedMs) },
      ],
      team: false,
      actions: ["report", "done"],
    };
  }

  const details = [
    ...(detail.role ? [{ label: "Role", value: detail.role }] : []),
    { label: "Break", value: allowance },
    ...address,
  ];

  if (now >= detail.endsAt) {
    return {
      pill: { label: "Ended", tone: "neutral" },
      note: { tone: "neutral", text: "You didn’t clock in for this shift." },
      rows: details,
      team: false,
      actions: ["report", "done"],
    };
  }

  // 10.1 Upcoming.
  const ms = detail.startsAt - now;
  return {
    pill: { label: "Upcoming", tone: "neutral" },
    note: {
      tone: "info",
      text:
        status === "pending_approval"
          ? "Your manual clock-in request is waiting for a manager to approve it."
          : ms > 0
            ? `Starts in ${minutes(ms)}.`
            : `Started ${minutes(-ms)} ago. You haven’t clocked in yet.`,
    },
    rows: details,
    team: false,
    actions: status === "not_clocked_in" ? ["request", "clock-in"] : ["request"],
  };
}
