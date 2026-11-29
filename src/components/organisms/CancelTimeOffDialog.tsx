"use client";

import { Button } from "@/components/atoms";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui";
import { dateRange, type TimeOffRequest } from "@/lib/time-off";

// "Cancel this request?" (Figma "Modal" 126:28072): 440px, 24px radius, dialog shadow, 28px
// padding (24px bottom), 18px gaps, over a slate-900/40 scrim; title Semi Bold 20/28 slate-900,
// message 14/20 slate-500, then Keep request (outline) and Cancel request (danger-600), equal
// width. Confirming withdraws the request (POST /time-off/{id}/cancel).
export interface CancelTimeOffDialogProps {
  /** The request to cancel; null = closed. */
  request: TimeOffRequest | null;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CancelTimeOffDialog({
  request,
  pending,
  onOpenChange,
  onConfirm,
}: CancelTimeOffDialogProps) {
  const type = request?.leaveType?.toLowerCase() ?? "time-off";
  return (
    <Dialog open={!!request} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 supports-backdrop-filter:backdrop-blur-none"
        className="flex w-110 max-w-[calc(100%-2rem)] flex-col gap-4.5 rounded-[24px] bg-white px-7 pt-7 pb-6 shadow-dialog ring-0 sm:max-w-110"
      >
        <DialogTitle className="type-ui-20 font-semibold text-slate-900">
          Cancel this request?
        </DialogTitle>
        <DialogDescription className="type-ui-14 text-slate-500">
          {request &&
            `Your ${type} request for ${dateRange(request.start, request.end)} will be withdrawn. It stays in your request history as Cancelled.`}
        </DialogDescription>
        <div className="flex gap-3">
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
