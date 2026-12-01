"use client";

import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui";
import { cn } from "@/lib/utils";

// The "Create a group" modal frame (Figma "Modal" 137:36912): 440px, white, 24px radius, 24px
// padding, 20px gaps, over a black 50% scrim (New chat popup 137:41285). Title Inter Semi Bold 16 ink over
// the step line (13 black-60), centred, 6px apart; then the body and the actions (right-aligned,
// 12px apart). Used by Create a group and New chat. Narrow screens: full width less 16px a side.
export interface StepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A request is running: the dialog stays open. */
  busy?: boolean;
  title: string;
  /** "Step 1 of 2 · Group details". */
  step: string;
  children: ReactNode;
  actions: ReactNode;
  /** 480px instead of 440px (New announcement, Figma 137:43272). */
  wide?: boolean;
}

export function StepDialog({
  open,
  onOpenChange,
  busy,
  title,
  step,
  children,
  actions,
  wide,
}: StepDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/50 supports-backdrop-filter:backdrop-blur-none"
        className={cn(
          "flex max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] flex-col gap-5 overflow-y-auto rounded-[24px] bg-white p-6 ring-0",
          wide ? "w-120 sm:max-w-120" : "w-110 sm:max-w-110",
        )}
      >
        <div className="flex flex-col items-center gap-1.5 text-center">
          <DialogTitle className="type-ui-16-19 font-semibold text-ink">{title}</DialogTitle>
          <DialogDescription className="type-ui-13-16 text-black-60">{step}</DialogDescription>
        </div>
        {children}
        <div className="flex items-center justify-end gap-3">{actions}</div>
      </DialogContent>
    </Dialog>
  );
}
