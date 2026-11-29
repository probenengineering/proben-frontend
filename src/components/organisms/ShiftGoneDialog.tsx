"use client";

import { useState } from "react";

import { Button } from "@/components/atoms";
import type { ShiftGone } from "@/lib/command-center/home-actions";
import type { OpenShift } from "@/lib/open-shifts";

import { ActionDialog } from "./ActionDialog";

// The shift went while you were looking at it (Figma C6 126:29475 "This shift has already been
// filled"): the modal card with one full-width green "See open shifts". The list refreshes behind
// it. Cancelled and started shifts (no frames) say so in the same card.
export interface ShiftGoneDialogProps {
  /** null = closed. */
  gone: { shift: OpenShift; reason: ShiftGone } | null;
  onClose: () => void;
}

const COPY: Record<ShiftGone, { title: string; message: (shift: string) => string }> = {
  taken: {
    title: "This shift has already been filled",
    message: (s) => `Someone else picked up ${s} while you were viewing it. We refreshed the list.`,
  },
  cancelled: {
    title: "This shift was cancelled",
    message: (s) => `${s} was cancelled while you were viewing it. We refreshed the list.`,
  },
  started: {
    title: "This shift has already started",
    message: (s) => `${s} started while you were viewing it. We refreshed the list.`,
  },
};

export function ShiftGoneDialog({ gone, onClose }: ShiftGoneDialogProps) {
  // Keep the last one on screen while the dialog fades out.
  const [last, setLast] = useState(gone);
  if (gone && gone !== last) setLast(gone);
  const shown = gone ?? last;
  const copy = COPY[shown?.reason ?? "taken"];
  return (
    <ActionDialog
      open={!!gone}
      onOpenChange={(open) => !open && onClose()}
      title={copy.title}
      description={shown ? copy.message(`${shown.shift.homeName} · ${shown.shift.date}`) : ""}
      actions={
        <Button variant="green" size="pill-lg" className="min-w-0 flex-1" onClick={onClose}>
          See open shifts
        </Button>
      }
    />
  );
}
