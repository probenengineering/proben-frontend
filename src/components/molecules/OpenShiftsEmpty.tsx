import type { ReactNode } from "react";

import { Icon } from "@/components/atoms";

// Open shifts with nothing to show (Figma C8 "Empty" 126:29707): slate-50, 16px radius, centred,
// 12px gaps; a 64px green-500/14 circle with a 28px green calendar, the title (Semi Bold 18/26
// slate-900), the message (14/20 slate-500) and an outline pill ("View my schedule"; "Clear
// search" for no results, which has no frame). It fills the rest of the page.
export interface OpenShiftsEmptyProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function OpenShiftsEmpty({ title, message, action }: OpenShiftsEmptyProps) {
  return (
    <div className="flex min-h-80 flex-1 animate-in flex-col items-center justify-center gap-3 rounded-[16px] bg-slate-50 px-6 py-10 text-center duration-200 fade-in-0 motion-reduce:animate-none">
      <span className="flex size-16 items-center justify-center rounded-full bg-green-500/14">
        <Icon name="calendar-green-28" size={28} />
      </span>
      <p className="type-ui-18-26 font-semibold text-slate-900">{title}</p>
      <p className="type-ui-14 text-slate-500">{message}</p>
      {action}
    </div>
  );
}
