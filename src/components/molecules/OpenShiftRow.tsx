"use client";

import { Button, DateBadge, StatePill, type StatePillTone } from "@/components/atoms";
import type { OpenShift } from "@/lib/open-shifts";
import { cn } from "@/lib/utils";

// One shift in Open shifts (Figma "Shift / Oakridge Group Home" 126:28880; My requests 126:29627):
// slate-200 divider, 16px vertical padding and gaps. The 52 × 56 date badge; the home (Semi Bold
// 15/21 slate-900) over "7:00 AM – 3:00 PM · 8 hours · Madison, WI" (13/18 slate-500, 2px apart);
// the detail (170px, 13/18 grey-700): the role, or "Submitted Nov 29"; the status (110px); then
// View (Semi Bold 13/18 green-ink) and a 38px outline pill ("Request shift", "Cancel request";
// disabled at 50%, e.g. "Requested"), 10px apart, right-aligned in 200px. Without a pill, View
// alone. The home name opens the drawer too. Narrow lists (below 860px) stack it beside the
// badge: home and status, the times, the detail, then the actions. A filled shift is greyed out
// (55% opacity, Figma "Shift / Landville Home" in C4 126:29220).
export interface OpenShiftRowProps {
  shift: OpenShift;
  /** The role (open shifts) or "Submitted Nov 29" (My requests). */
  detail: string;
  status: { label: string; tone: StatePillTone };
  onView: () => void;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** Greyed out (a filled shift). */
  muted?: boolean;
}

export function OpenShiftRow({
  shift: s,
  detail,
  status,
  onView,
  action,
  muted,
}: OpenShiftRowProps) {
  const pill = <StatePill tone={status.tone}>{status.label}</StatePill>;
  const name = (
    <button
      type="button"
      onClick={onView}
      className="max-w-full truncate text-left type-ui-15-21 font-semibold text-slate-900 underline-offset-2 hover:underline"
    >
      {s.homeName}
    </button>
  );
  const meta = (
    <p className="type-ui-13 whitespace-pre-wrap text-slate-500">
      {/* Each part stays on one line; wrapping happens at the dots. */}
      {[s.time, s.length, s.place]
        .filter((part): part is string => !!part)
        .map((part) => part.replace(/ /g, " "))
        .join("  ·  ")}
    </p>
  );
  const info = <span className="truncate type-ui-13 text-grey-700">{detail}</span>;
  const actions = (
    <span className="flex items-center justify-end gap-2.5">
      <button
        type="button"
        onClick={onView}
        className="type-ui-13 font-semibold text-green-ink underline-offset-2 hover:underline"
      >
        View
      </button>
      {action && (
        <Button
          variant="outline"
          size="pill"
          className="py-2"
          disabled={action.disabled}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </span>
  );

  return (
    <li
      className={cn(
        "flex items-start gap-4 border-b border-slate-200 py-4 @min-[860px]:items-center",
        muted && "opacity-55",
      )}
    >
      <DateBadge variant="lg" weekday={s.weekday} day={s.day} />
      <div className="hidden min-w-px flex-1 items-center gap-4 @min-[860px]:flex">
        <div className="flex min-w-px flex-1 flex-col items-start gap-0.5">
          {name}
          {meta}
        </div>
        <span className="flex w-42.5 shrink-0">{info}</span>
        <span className="flex w-27.5 shrink-0">{pill}</span>
        <span className="flex h-10 w-50 shrink-0 items-center justify-end">{actions}</span>
      </div>
      <div className="flex min-w-px flex-1 flex-col gap-1 @min-[860px]:hidden">
        <div className="flex items-start gap-3">
          <span className="flex min-w-0 flex-1">{name}</span>
          {pill}
        </div>
        {meta}
        {info}
        <div className="pt-1.5">{actions}</div>
      </div>
    </li>
  );
}
