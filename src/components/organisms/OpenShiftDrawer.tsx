"use client";

import { useState } from "react";

import { Button, Icon, StatePill } from "@/components/atoms";
import { DrawerFooter, DrawerNote, EligibilityList, StaffSummaryRow } from "@/components/molecules";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { ShiftDrawerView } from "@/lib/open-shift-drawer-view";
import type { OpenShift } from "@/lib/open-shifts";
import type { PickupRequest } from "@/lib/pickup-requests";

// Open shift drawer (Figma "Shift drawer" 126:29053, not eligible 126:29434): 460px, 24px radius,
// 10px from the edges, side-drawer shadow, slate-900/40 scrim; full width on phones. Body 28 × 24,
// 20px gaps: status pill with a 38px ✕; the home (Semi Bold 20/28) over "Fri, 26 Oct · 7:00 AM –
// 3:00 PM · 8 hours" (14/20 slate-500), 6px apart; details box (100px labels, 11px rows);
// Eligibility; the note (blue, or red when you can't take the shift). Footer: Close + Request
// shift (green, at 50% and disabled when a check fails). Filled shifts, shifts you've picked up
// and your requests (no Figma frames) leave out Eligibility; a pending request has Cancel request.
export interface OpenShiftDrawerProps {
  /** null = closed. */
  view: ShiftDrawerView | null;
  onClose: () => void;
  onPickUp: (shift: OpenShift) => void;
  onCancelRequest: (request: PickupRequest) => void;
}

function Body({
  view: v,
  onClose,
  onPickUp,
  onCancelRequest,
}: OpenShiftDrawerProps & { view: ShiftDrawerView }) {
  const s = v.shift;
  const action = v.action;
  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-5 overflow-y-auto px-7 py-6">
        <div className="flex items-center gap-2">
          <StatePill tone={v.status.tone}>{v.status.label}</StatePill>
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
          <SheetTitle className="type-ui-20 font-semibold text-slate-900">{s.homeName}</SheetTitle>
          <SheetDescription className="type-ui-14 text-slate-500">
            {`${s.date} · ${s.time} · ${s.length}`}
          </SheetDescription>
        </div>
        <dl className="flex flex-col rounded-[12px] border border-slate-200 px-4">
          {v.rows.map((row, i) => (
            <StaffSummaryRow
              key={row.label}
              label={row.label}
              small
              roomy
              divider={i < v.rows.length - 1}
            >
              {row.value}
            </StaffSummaryRow>
          ))}
        </dl>
        {v.checks && <EligibilityList checks={v.checks} />}
        <DrawerNote tone={v.note.tone} icon={v.note.icon}>
          {v.note.text}
        </DrawerNote>
      </div>
      <DrawerFooter>
        {action?.kind === "cancel" && (
          <Button
            variant="destructive"
            size="pill-lg"
            className="min-w-0 flex-1 bg-danger-600 hover:bg-danger-600/90"
            onClick={() => onCancelRequest(action.request)}
          >
            Cancel request
          </Button>
        )}
        <Button variant="outline" size="pill-lg" className="min-w-0 flex-1" onClick={onClose}>
          Close
        </Button>
        {action?.kind === "pickup" && (
          <Button
            variant="green"
            size="pill-lg"
            className="min-w-0 flex-1"
            disabled={action.disabled}
            onClick={() => onPickUp(s)}
          >
            Request shift
          </Button>
        )}
      </DrawerFooter>
    </>
  );
}

export function OpenShiftDrawer({ view, ...props }: OpenShiftDrawerProps) {
  // Keep the last view on screen while the drawer slides out.
  const [last, setLast] = useState(view);
  if (view && view !== last) setLast(view);
  const shown = view ?? last;
  return (
    <Sheet open={!!view} onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 supports-backdrop-filter:backdrop-blur-none"
        className="gap-0 overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-side-drawer outline-none data-[side=right]:inset-y-2.5 data-[side=right]:right-2.5 data-[side=right]:h-auto data-[side=right]:w-115 data-[side=right]:max-w-[calc(100%-1.25rem)] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-115"
      >
        {shown && <Body key={shown.shift.id} view={shown} {...props} />}
      </SheetContent>
    </Sheet>
  );
}
