"use client";

import { Button, Icon, StatePill } from "@/components/atoms";
import { DrawerNote, StaffSummaryRow, TeamMember } from "@/components/molecules";
import { SheetTitle } from "@/components/ui";
import { SheetDescription } from "@/components/ui/sheet";
import type { ShiftTeammate } from "@/lib/command-center/home-actions";
import { formatTime } from "@/lib/command-center/time";
import type { ShiftDetail } from "@/lib/shift-detail";
import type { ShiftDrawerAction, ShiftDrawerView } from "@/lib/shift-drawer-view";

// View shift drawer body (Figma 10.1 126:26560, 10.2 126:26722, 10.3 126:26884). Body 28 × 24,
// 20px gaps: status pill with a 38px ✕; title Semi Bold 20/28 over the date line (14/20
// slate-500); the note; details box (slate-200 border, 12px radius, 16px sides, 110px labels, 11px
// rows; Address with a green Directions link); Team on shift (while working); Handover notes.
// Footer (slate-200 top border, 16 / 20 / 28 padding, 12px gap): two equal pill buttons.
export interface ShiftDetailViewProps {
  detail: ShiftDetail;
  view: ShiftDrawerView;
  /** The home's team; null while loading. */
  team: ShiftTeammate[] | null;
  /** A clock action is saving. */
  busy: boolean;
  onClose: () => void;
  onAction: (action: ShiftDrawerAction) => void;
}

const ACTIONS: Record<
  ShiftDrawerAction,
  { label: string; variant: "outline" | "green" | "muted" }
> = {
  request: { label: "Request change", variant: "outline" },
  "clock-in": { label: "Clock in", variant: "green" },
  break: { label: "Start break", variant: "outline" },
  "end-break": { label: "End break", variant: "outline" },
  "break-used": { label: "Break used", variant: "muted" },
  "clock-out": { label: "Clock out", variant: "green" },
  report: { label: "Report an issue", variant: "outline" },
  done: { label: "Done", variant: "green" },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex animate-in flex-col gap-2.5 duration-200 fade-in-0">
      <h3 className="type-ui-14 font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

export function ShiftDetailView({
  detail,
  view,
  team,
  busy,
  onClose,
  onAction,
}: ShiftDetailViewProps) {
  const onShift = view.team ? (team ?? []).filter((m) => m.onShift && !m.isMe) : [];
  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-5 overflow-y-auto px-7 py-6">
        <div className="flex items-center gap-2">
          <StatePill tone={view.pill.tone}>{view.pill.label}</StatePill>
          <span className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9.5 items-center justify-center rounded-full border border-grey-300 bg-white transition-[background-color,scale] hover:bg-slate-50 active:scale-95 motion-reduce:active:scale-100"
          >
            <Icon name="close-circle-20" />
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          <SheetTitle className="type-ui-20 font-semibold text-slate-900">
            {detail.title}
          </SheetTitle>
          <SheetDescription className="type-ui-14 text-slate-500">{detail.when}</SheetDescription>
        </div>
        <DrawerNote tone={view.note.tone}>{view.note.text}</DrawerNote>
        <dl className="flex flex-col rounded-[12px] border border-slate-200 px-4">
          {view.rows.map((row, i) => (
            <StaffSummaryRow
              key={row.label}
              label={row.label}
              compact
              roomy
              divider={i < view.rows.length - 1}
            >
              {row.directionsUrl ? (
                // Phones wrap the address with Directions under it; wider screens keep one line.
                <span className="flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-start max-sm:gap-1">
                  <span className="min-w-0 sm:truncate" title={row.value}>
                    {row.value}
                  </span>
                  <a
                    href={row.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 type-ui-13 font-semibold text-green-ink hover:underline"
                  >
                    Directions
                  </a>
                </span>
              ) : (
                row.value
              )}
            </StaffSummaryRow>
          ))}
        </dl>
        {onShift.length > 0 && (
          <Section title="Team on shift">
            <ul className="flex flex-col gap-2.5">
              {onShift.map((m) => (
                <TeamMember
                  key={m.id}
                  name={m.name}
                  tight
                  role={[
                    m.role,
                    m.shiftEndsAt && `until ${formatTime(m.shiftEndsAt, detail.timeZone)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
            </ul>
          </Section>
        )}
        {detail.notes && (
          <section className="flex flex-col gap-2">
            <h3 className="type-ui-14 font-semibold text-slate-900">Handover notes</h3>
            <p className="type-ui-14 whitespace-pre-line text-grey-700">{detail.notes}</p>
          </section>
        )}
      </div>
      <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-7 pt-4 pb-5">
        {view.actions.map((key) => {
          const action = ACTIONS[key];
          const saving = busy && (key === "break" || key === "end-break");
          return (
            <Button
              key={key}
              variant={action.variant}
              size="pill-lg"
              className="min-w-0 flex-1"
              disabled={key === "break-used" || saving}
              onClick={() => onAction(key)}
            >
              {saving ? (key === "break" ? "Starting…" : "Ending…") : action.label}
            </Button>
          );
        })}
      </div>
    </>
  );
}
