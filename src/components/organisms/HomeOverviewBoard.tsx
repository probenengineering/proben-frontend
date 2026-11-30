"use client";

import { useState } from "react";

import { useShiftClock } from "@/hooks/useShiftClock";
import type { ApiAttendance } from "@/lib/command-center/types";
import type { ScheduledShift } from "@/lib/shift-clock/types";
import type { ShiftDetail } from "@/lib/shift-detail";

import { ClockCard } from "./ClockCard";
import { ShiftDrawer } from "./ShiftDrawer";
import { TodaySchedule, type TodayScheduleProps } from "./TodaySchedule";

// Home "Overview" main column on the client: My time and Today's schedule share one live clock,
// so a shift opened from the schedule (View shift drawer) clocks in, breaks and clocks out
// through the same state as the card.
export interface HomeOverviewBoardProps {
  /** null = no shift today. */
  shift: ScheduledShift | null;
  /** The live clock from GET /attendance; null when signed out or it couldn't load. */
  attendance: ApiAttendance | null;
  /** Open shifts count, for the no-shift note. */
  openShiftsAvailable: number;
  /** "Fri, 26 Oct · 8:00 AM at Oakridge Group Home", for the Shift complete note. */
  nextShift?: string;
  schedule: TodayScheduleProps | null;
  shiftDetails: ShiftDetail[];
}

export function HomeOverviewBoard({
  shift,
  attendance,
  openShiftsAvailable,
  nextShift,
  schedule,
  shiftDetails,
}: HomeOverviewBoardProps) {
  const clock = useShiftClock(shift, attendance, openShiftsAvailable, nextShift);
  const [openId, setOpenId] = useState<string | null>(null);
  const detail = shiftDetails.find((d) => d.id === openId) ?? null;

  return (
    <>
      <ClockCard shift={shift} clock={clock} />
      {schedule && <TodaySchedule {...schedule} onOpenShift={setOpenId} />}
      <ShiftDrawer
        detail={detail}
        clockShift={shift}
        clock={clock}
        onClose={() => setOpenId(null)}
        onReopen={setOpenId}
      />
    </>
  );
}
