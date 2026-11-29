"use client";

import { StatePill } from "@/components/atoms";
import {
  daysLabel,
  fullRange,
  shortDate,
  TIME_OFF_STATUS,
  type TimeOffRequest,
} from "@/lib/time-off";
import { cn } from "@/lib/utils";

import { TIME_OFF_COLUMNS as C } from "./TimeOffTableHeader";

// One time-off request (Figma "Request / Vacation Dec 22, 2026" 126:27341): white, slate-200
// divider, 16px padding and gaps. Leave type Semi Bold 14/20 slate-900; dates, duration and
// submitted on 13/18 grey-700; status pill; Cancel (pending only, Semi Bold 13/18 danger-600) and
// View details (green-ink). A just-submitted request is green-500/8 (126:27610). The leave type
// opens the details too. Narrow tables (below 790px) stack it: type and status, then the dates,
// then the actions.
export interface TimeOffRowProps {
  request: TimeOffRequest;
  highlighted?: boolean;
  onView: (request: TimeOffRequest) => void;
  onCancel: (request: TimeOffRequest) => void;
}

const VALUE = "type-ui-13 text-grey-700";

export function TimeOffRow({ request: r, highlighted, onView, onCancel }: TimeOffRowProps) {
  const status = TIME_OFF_STATUS[r.status];
  const type = r.leaveType ?? "Time off";
  const actions = (
    <span className="flex items-center gap-4 type-ui-13 font-semibold">
      {r.status === "pending" && (
        <button
          type="button"
          onClick={() => onCancel(r)}
          className="text-danger-600 underline-offset-2 hover:underline"
        >
          Cancel
        </button>
      )}
      <button
        type="button"
        onClick={() => onView(r)}
        className="text-green-ink underline-offset-2 hover:underline"
      >
        View details
      </button>
    </span>
  );
  const title = (
    <button
      type="button"
      onClick={() => onView(r)}
      className="truncate text-left type-ui-14 font-semibold text-slate-900 underline-offset-2 hover:underline"
    >
      {type}
    </button>
  );

  return (
    <li
      className={cn(
        "border-b border-slate-200 p-4 transition-colors duration-150 last:border-b-0",
        highlighted ? "bg-green-500/8" : "bg-white hover:bg-slate-50/70",
      )}
    >
      <div className="hidden items-center gap-4 @min-[790px]:flex">
        <span className={cn("flex min-w-0", C.leave)}>{title}</span>
        <span className={cn(VALUE, C.start)}>{shortDate(r.start)}</span>
        <span className={cn(VALUE, C.end)}>{shortDate(r.end)}</span>
        <span className={cn(VALUE, C.duration)}>{daysLabel(r.workingDays)}</span>
        <span className={cn(VALUE, C.submitted)}>{shortDate(r.submitted)}</span>
        <span className={C.status}>
          <StatePill tone={status.tone}>{status.label}</StatePill>
        </span>
        <span className={C.actions}>{actions}</span>
      </div>
      <div className="flex flex-col gap-2 @min-[790px]:hidden">
        <div className="flex items-center gap-3">
          <span className="flex min-w-0 flex-1">{title}</span>
          <StatePill tone={status.tone}>{status.label}</StatePill>
        </div>
        <p className={VALUE}>{`${fullRange(r.start, r.end)} · ${daysLabel(r.workingDays)}`}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex-1 type-ui-12-17 text-slate-500">
            Submitted {shortDate(r.submitted)}
          </span>
          {actions}
        </div>
      </div>
    </li>
  );
}
