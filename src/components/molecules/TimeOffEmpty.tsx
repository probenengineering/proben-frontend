import Link from "next/link";

import { Button, Icon } from "@/components/atoms";

// No time-off requests yet (Figma "Empty" 126:28293): slate-50, 16px radius, centred, 14px gaps;
// a 64px green-500/14 circle with a 28px green calendar, "No time-off requests yet" (Semi Bold
// 18/26 slate-900), "You haven't submitted any time-off requests." (14/20 slate-500) and a green
// Request time off pill. It fills the rest of the page.
export interface TimeOffEmptyProps {
  href: string;
}

export function TimeOffEmpty({ href }: TimeOffEmptyProps) {
  return (
    <div className="flex min-h-80 flex-1 animate-in flex-col items-center justify-center gap-3.5 rounded-[16px] bg-slate-50 px-6 py-10 text-center duration-200 fade-in-0 motion-reduce:animate-none">
      <span className="flex size-16 items-center justify-center rounded-full bg-green-500/14">
        <Icon name="calendar-green-28" size={28} />
      </span>
      <p className="type-ui-18-26 font-semibold text-slate-900">No time-off requests yet</p>
      <p className="type-ui-14 text-slate-500">You haven’t submitted any time-off requests.</p>
      <Button variant="green" size="pill-lg" render={<Link href={href} />} nativeButton={false}>
        Request time off
      </Button>
    </div>
  );
}
