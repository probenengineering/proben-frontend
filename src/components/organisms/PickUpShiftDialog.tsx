"use client";

import { useState } from "react";

import { Button } from "@/components/atoms";
import { StaffSummaryRow } from "@/components/molecules";
import type { OpenShift } from "@/lib/open-shifts";

import { ActionDialog } from "./ActionDialog";

// "Request this shift?" (Figma "Modal" 126:29204): the modal card with a slate-50 summary (14px
// radius, 16 × 4 padding, 100px labels, 10px rows): Home, Date, Time; then Go back (outline) and
// Send request (green), equal width. The request goes to the home's manager (the shift lead).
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
      title="Request this shift?"
      description={`Your request goes to ${s?.managerName ?? "your manager"} for approval. The shift isn’t on your schedule until it’s approved.`}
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
            {pending ? "Sending…" : "Send request"}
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
