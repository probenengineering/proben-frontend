"use client";

import { useState } from "react";

import { Sheet, SheetContent } from "@/components/ui";
import type { ShiftClockState } from "@/hooks/useShiftClock";
import { useShiftTeams } from "@/hooks/useShiftTeams";
import type { ScheduledShift } from "@/lib/shift-clock/types";
import type { ShiftDetail } from "@/lib/shift-detail";
import { buildShiftDrawerView, type ShiftDrawerAction } from "@/lib/shift-drawer-view";
import { showActionToast, showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

import { ReportIssueView } from "./ReportIssueView";
import { ShiftChangeRequestView } from "./ShiftChangeRequestView";
import { ShiftDetailView } from "./ShiftDetailView";

// View shift drawer (Figma "Shift drawer" 126:26560): 460px, 24px radius, 10px from the edges,
// side-drawer shadow, slate-900/40 scrim; full width on phones (less the 10px edges). Opened from
// a shift in Today's schedule. The details (10.1–10.3) and Request a shift change (10.4) swap in
// place, as does Report an issue (no Figma frame); the forms keep their entries when you go back.
// Sending a change closes the drawer with "Shift change request sent to Grace Okafor." (10.5),
// whose View reopens the shift (`onReopen`). The shift the "My time" card runs on shares its live
// clock: Clock in / Clock out close the drawer and open the card's confirmation modals, breaks run
// in place. On open, the shift's team (Team on shift) and the home's team (Swap with) load.
export interface ShiftDrawerProps {
  /** null = closed. */
  detail: ShiftDetail | null;
  /** The shift the clock runs on. */
  clockShift: ScheduledShift | null;
  clock: ShiftClockState;
  onClose: () => void;
  /** Opens a shift's drawer again (the "sent" toast's View). */
  onReopen: (shiftId: string) => void;
}

type Step = "details" | "request" | "report";

function Flow({
  detail,
  clockShift,
  clock,
  onClose,
  onReopen,
}: ShiftDrawerProps & { detail: ShiftDetail }) {
  const [view, setView] = useState<Step>("details");
  const [opened, setOpened] = useState<Step[]>([]);
  const [back, setBack] = useState(false);
  const { team, teamFailed, crew } = useShiftTeams(detail.id, detail.homeId);

  const mine = clockShift?.id === detail.id;
  const shown = buildShiftDrawerView({
    detail,
    live: mine && clockShift ? { clock: clock.clock, shift: clockShift } : null,
    now: clock.now,
  });

  const open = (step: Step) => {
    setOpened((list) => (list.includes(step) ? list : [...list, step]));
    setView(step);
  };
  const toDetails = () => {
    setBack(true);
    setView("details");
  };

  const act = (action: ShiftDrawerAction) => {
    if (action === "request") return open("request");
    if (action === "clock-in" || action === "clock-out") {
      onClose();
      return action === "clock-in" ? clock.on.clockIn() : clock.on.clockOut();
    }
    if (action === "break") return clock.on.takeBreak();
    if (action === "end-break") return clock.on.endBreak();
    if (action === "report") {
      return shown.attendanceId
        ? open("report")
        : showToast("error", "This shift has no attendance record to report on.");
    }
    if (action === "done") onClose();
  };

  return (
    <>
      <div
        className={cn(
          view === "details" ? "flex min-h-0 flex-1 flex-col" : "hidden",
          back && "animate-in duration-200 fade-in-0 slide-in-from-left-4",
        )}
      >
        <ShiftDetailView
          detail={detail}
          view={shown}
          team={crew}
          busy={clock.busy}
          onClose={onClose}
          onAction={act}
        />
      </div>
      {opened.includes("request") && (
        <div className={view === "request" ? STEP : "hidden"}>
          <ShiftChangeRequestView
            detail={detail}
            team={team}
            teamFailed={teamFailed}
            onClose={onClose}
            onBack={toDetails}
            onSent={(manager) => {
              onClose();
              showActionToast(
                `Shift change request sent to ${manager ?? "your manager"}.`,
                "View",
                () => onReopen(detail.id),
              );
            }}
          />
        </div>
      )}
      {opened.includes("report") && shown.attendanceId && (
        <div className={view === "report" ? STEP : "hidden"}>
          <ReportIssueView
            detail={detail}
            attendanceId={shown.attendanceId}
            onClose={onClose}
            onBack={toDetails}
            onSent={() => {
              onClose();
              showToast("success", "Issue reported. Your manager will look into it.");
            }}
          />
        </div>
      )}
    </>
  );
}

const STEP = "flex min-h-0 flex-1 animate-in flex-col duration-200 fade-in-0 slide-in-from-right-4";

export function ShiftDrawer({ detail, ...props }: ShiftDrawerProps) {
  // Keep the last shift on screen while the drawer slides out; each opening starts fresh.
  const [last, setLast] = useState(detail);
  const [open, setOpen] = useState(!!detail);
  const [opening, setOpening] = useState(0);
  if (detail && detail !== last) setLast(detail);
  if (!!detail !== open) {
    setOpen(!!detail);
    if (detail) setOpening((n) => n + 1);
  }
  const shown = detail ?? last;

  return (
    <Sheet open={!!detail} onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 supports-backdrop-filter:backdrop-blur-none"
        className="gap-0 overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-side-drawer outline-none data-[side=right]:inset-y-2.5 data-[side=right]:right-2.5 data-[side=right]:h-auto data-[side=right]:w-115 data-[side=right]:max-w-[calc(100%-1.25rem)] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-115"
      >
        {shown && <Flow key={`${shown.id}-${opening}`} detail={shown} {...props} />}
      </SheetContent>
    </Sheet>
  );
}
