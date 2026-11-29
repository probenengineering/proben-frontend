"use client";

import { useState } from "react";

import { Button } from "@/components/atoms";
import { StaffSummaryRow } from "@/components/molecules";
import type { OpenShift } from "@/lib/open-shifts";

import { ActionDialog } from "./ActionDialog";

// "Pick up this shift?" (Figma "Modal" 126:29204, "Request this shift?"): the modal card with a
// slate-50 summary (14px radius, 16 × 4 padding, 100px labels, 10px rows): Home, Date, Time; then
// Go back (outline) and Pick up shift (green), equal width. The API books the shift straight
// away, so the copy says so (Figma's says it goes to a manager for approval).
export interface PickUpShiftDialogProps {
  /** The shift to pick up; null = closed. */
  shift: OpenShift | null;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function PickUpShiftDialog({
  shift,
  pending,
  onOpenChange,
  onConfirm,
}: PickUpShiftDialogProps) {
  // Keep the last shift on screen while the dialog fades out.
  const [last, setLast] = useState(shift);
  if (shift && shift !== last) setLast(shift);
  const s = shift ?? last;
  const rows = s
    ? [
        { label: "Home", value: s.homeName },
        { label: "Date", value: s.date },
        { label: "Time", value: s.time },
      ]
    : [];
  return (
    <ActionDialog
      open={!!shift}
      onOpenChange={onOpenChange}
      busy={pending}
      title="Pick up this shift?"
      description="It goes straight onto your schedule. You don’t need a manager to approve it."
      actions={
        <>
          <Button
            variant="outline"
            size="pill-lg"
            className="min-w-0 flex-1"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Go back
          </Button>
          <Button
            variant="green"
            size="pill-lg"
            className="min-w-0 flex-1"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Picking up…" : "Pick up shift"}
          </Button>
        </>
      }
    >
      <dl className="flex flex-col rounded-[14px] bg-slate-50 px-4 py-1">
        {rows.map((row, i) => (
          <StaffSummaryRow key={row.label} label={row.label} small divider={i < rows.length - 1}>
            {row.value}
          </StaffSummaryRow>
        ))}
      </dl>
    </ActionDialog>
  );
}
