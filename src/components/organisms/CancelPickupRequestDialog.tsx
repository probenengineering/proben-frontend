"use client";

import { useState } from "react";

import { Button } from "@/components/atoms";
import type { PickupRequest } from "@/lib/pickup-requests";

import { ActionDialog } from "./ActionDialog";

// "Cancel this request?" for a pending pick-up request (My requests, Figma C7 126:29587; the
// confirmation has no frame, so it's the modal card with Keep request (outline) and Cancel
// request (danger-600), as cancelling time off, Figma 126:28072).
export interface CancelPickupRequestDialogProps {
  /** The request to cancel; null = closed. */
  request: PickupRequest | null;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CancelPickupRequestDialog({
  request,
  pending,
  onOpenChange,
  onConfirm,
}: CancelPickupRequestDialogProps) {
  // Keep the last request on screen while the dialog fades out.
  const [last, setLast] = useState(request);
  if (request && request !== last) setLast(request);
  const r = request ?? last;
  return (
    <ActionDialog
      open={!!request}
      onOpenChange={onOpenChange}
      busy={pending}
      title="Cancel this request?"
      description={
        r ? `Your request to pick up ${r.shift.homeName} · ${r.shift.date} will be withdrawn.` : ""
      }
      actions={
        <>
          <Button
            variant="outline"
            size="pill-lg"
            className="min-w-0 flex-1"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Keep request
          </Button>
          <Button
            variant="destructive"
            size="pill-lg"
            className="min-w-0 flex-1 bg-danger-600 hover:bg-danger-600/90"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Cancelling…" : "Cancel request"}
          </Button>
        </>
      }
    />
  );
}
