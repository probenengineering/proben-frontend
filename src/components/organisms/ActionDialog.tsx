"use client";

import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui";

// The small modal card in Open shifts (Figma "Modal" 126:29204 confirm, 126:29582 filled): 460px,
// 24px radius, dialog shadow, 28px padding (24px bottom), 18px gaps, over a slate-900/40 scrim;
// title Semi Bold 20/28 slate-900, message 14/20 slate-500, optional body, then the buttons in a
// row, 12px apart.
export interface ActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A request is running: the dialog stays open. */
  busy?: boolean;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  /** The buttons (each `flex-1` for equal widths). */
  actions: ReactNode;
}

export function ActionDialog({
  open,
  onOpenChange,
  busy,
  title,
  description,
  children,
  actions,
}: ActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 supports-backdrop-filter:backdrop-blur-none"
        className="flex w-115 max-w-[calc(100%-2rem)] flex-col gap-4.5 rounded-[24px] bg-white px-7 pt-7 pb-6 shadow-dialog ring-0 sm:max-w-115"
      >
        <DialogTitle className="type-ui-20 font-semibold text-slate-900">{title}</DialogTitle>
        <DialogDescription className="type-ui-14 text-slate-500">{description}</DialogDescription>
        {children}
        <div className="flex gap-3">{actions}</div>
      </DialogContent>
    </Dialog>
  );
}
