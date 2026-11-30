"use client";

import { useState } from "react";

import { Button, Icon, StatePill } from "@/components/atoms";
import { ManagerResponse, StaffSummaryRow } from "@/components/molecules";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui";
import { SheetDescription } from "@/components/ui/sheet";
import { formatBytes } from "@/lib/format-bytes";
import {
  dateRange,
  daysLabel,
  longDate,
  shortDate,
  TIME_OFF_STATUS,
  type TimeOffRequest,
} from "@/lib/time-off";

// Time-off request drawer (Figma "Request drawer" 126:27855 pending, 126:28218 declined): 460px,
// 24px radius, 10px from the edges, side-drawer shadow, slate-900/40 scrim; full width on phones.
// Body 28 × 24, 20px gaps: status pill with a 38px ✕; "Vacation · Dec 22 – 26" (Semi Bold 20/28);
// details box (120px labels, 11px rows); Reason; Supporting documents and Manager response, or
// the red Declined note. Footer: pending → Cancel request (danger-600) + Close; declined → Close
// + Request new dates (green); approved and cancelled (no Figma frame) → Close. Attached documents
// (no Figma frame) are links that open the file in a new tab; none reads "None attached."
export interface TimeOffDrawerProps {
  /** null = closed. */
  request: TimeOffRequest | null;
  onClose: () => void;
  onCancel: (request: TimeOffRequest) => void;
  onRequestNewDates: (request: TimeOffRequest) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="type-ui-14 font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

function Body({
  request: r,
  onClose,
  onCancel,
  onRequestNewDates,
}: TimeOffDrawerProps & { request: TimeOffRequest }) {
  const status = TIME_OFF_STATUS[r.status];
  const type = r.leaveType ?? "Time off";
  const rows = [
    ...(r.requestNumber ? [{ label: "Request ID", value: r.requestNumber }] : []),
    { label: "Leave type", value: type },
    { label: "Start date", value: longDate(r.start) },
    { label: "End date", value: longDate(r.end) },
    { label: "Duration", value: daysLabel(r.workingDays) },
    { label: "Submitted on", value: shortDate(r.submitted) },
  ];
  const close = (
    <Button variant="outline" size="pill-lg" className="min-w-0 flex-1" onClick={onClose}>
      Close
    </Button>
  );
  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-5 overflow-y-auto px-7 py-6">
        <div className="flex items-center gap-2">
          <StatePill tone={status.tone}>{status.label}</StatePill>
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
        <SheetTitle className="type-ui-20 font-semibold text-slate-900">
          {`${type} · ${dateRange(r.start, r.end)}`}
        </SheetTitle>
        <SheetDescription className="sr-only">{`${status.label} time-off request`}</SheetDescription>
        <dl className="flex flex-col rounded-[12px] border border-slate-200 px-4">
          {rows.map((row, i) => (
            <StaffSummaryRow
              key={row.label}
              label={row.label}
              narrow
              roomy
              divider={i < rows.length - 1}
            >
              {row.value}
            </StaffSummaryRow>
          ))}
        </dl>
        <Section title="Reason">
          <p
            className={`type-ui-14 whitespace-pre-line ${r.reason ? "text-grey-700" : "text-slate-500"}`}
          >
            {r.reason || "No reason given."}
          </p>
        </Section>
        {r.status !== "declined" && (
          <Section title="Supporting documents">
            {r.attachments.length ? (
              <ul className="flex flex-col gap-1">
                {r.attachments.map((a) => (
                  <li key={a.id} className="type-ui-14">
                    <a
                      href={`/api/files/${encodeURIComponent(a.id)}?name=${encodeURIComponent(a.name)}&inline=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-green-ink underline-offset-2 hover:underline"
                    >
                      {a.name}
                    </a>
                    {a.size !== undefined && (
                      <span className="text-slate-500">{`  ·  ${formatBytes(a.size)}`}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="type-ui-14 text-slate-500">None attached.</p>
            )}
          </Section>
        )}
        <ManagerResponse
          status={r.status}
          feedback={r.feedback}
          managerName={r.managerName}
          reviewed={r.reviewed}
        />
      </div>
      <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-7 pt-4 pb-5">
        {r.status === "pending" && (
          <Button
            variant="destructive"
            size="pill-lg"
            className="min-w-0 flex-1 bg-danger-600 hover:bg-danger-600/90"
            onClick={() => onCancel(r)}
          >
            Cancel request
          </Button>
        )}
        {close}
        {r.status === "declined" && (
          <Button
            variant="green"
            size="pill-lg"
            className="min-w-0 flex-1"
            onClick={() => onRequestNewDates(r)}
          >
            Request new dates
          </Button>
        )}
      </div>
    </>
  );
}

export function TimeOffDrawer({ request, ...props }: TimeOffDrawerProps) {
  // Keep the last request on screen while the drawer slides out.
  const [last, setLast] = useState(request);
  if (request && request !== last) setLast(request);
  const shown = request ?? last;
  return (
    <Sheet open={!!request} onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 supports-backdrop-filter:backdrop-blur-none"
        className="gap-0 overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-side-drawer outline-none data-[side=right]:inset-y-2.5 data-[side=right]:right-2.5 data-[side=right]:h-auto data-[side=right]:w-115 data-[side=right]:max-w-[calc(100%-1.25rem)] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-115"
      >
        {shown && <Body key={shown.id} request={shown} {...props} />}
      </SheetContent>
    </Sheet>
  );
}
