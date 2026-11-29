import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/atoms";
import { cn } from "@/lib/utils";

// Note box in the View shift drawer (Figma "Note" 126:26569 / 126:26731, grey 126:27055): 12px
// radius, 14 × 12 padding, 10px gap. Info: info-50, 18px blue clock, Medium 13/18 info-700.
// Success: verified-50, 18px green clock, Medium 13/18 verified-700. Neutral: slate-50, 16px grey
// info icon, Regular 13/18 slate-500. Danger (open shift you can't take, 126:29469): danger-50,
// 18px dark red info icon, Medium 13/18 danger-700.
export type DrawerNoteTone = "info" | "success" | "neutral" | "danger";

const tones: Record<DrawerNoteTone, { box: string; icon: IconName; size: number }> = {
  info: { box: "bg-info-50 font-medium text-info-700", icon: "clock-blue-18", size: 18 },
  danger: {
    box: "bg-danger-50 font-medium text-danger-700",
    icon: "info-red-dark-18",
    size: 18,
  },
  success: {
    box: "bg-verified-50 font-medium text-verified-700",
    icon: "clock-green-18",
    size: 18,
  },
  neutral: { box: "bg-slate-50 text-slate-500", icon: "info-grey-16", size: 16 },
};

export interface DrawerNoteProps {
  tone: DrawerNoteTone;
  /** Another icon at the tone's size, e.g. the blue info icon (Open shift drawer, 126:29091). */
  icon?: IconName;
  children: ReactNode;
}

export function DrawerNote({ tone, icon, children }: DrawerNoteProps) {
  const t = tones[tone];
  return (
    <p
      className={cn(
        "flex w-full items-center gap-2.5 rounded-[12px] px-3.5 py-3 type-ui-13 transition-colors duration-200",
        t.box,
      )}
    >
      <Icon name={icon ?? t.icon} size={t.size} />
      <span className="min-w-0 flex-1">{children}</span>
    </p>
  );
}
