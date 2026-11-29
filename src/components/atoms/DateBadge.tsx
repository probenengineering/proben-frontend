import { cn } from "@/lib/utils";

// Green date tile: weekday over day number.
// "soft" = Open Shift Card (Figma 60:5662): 44px, 10px radius, 12% green tint, green-ink text,
//   Inter Bold 10/12 + Semi Bold 16/20.
// "solid" = day popover (Figma 60:7513): 48 × 52, 12px radius, green-500 fill, white text,
//   Inter Bold 10/14 + Semi Bold 20/26.
// "lg" = Open shifts list (Figma "Date badge" 126:28881): 52 × 56, 12px radius, 12% green tint,
//   green-ink text, Inter Semi Bold 11/16 + Semi Bold 20/28.
export interface DateBadgeProps {
  /** "TUE". */
  weekday: string;
  /** "23". */
  day: string | number;
  variant?: "soft" | "solid" | "lg";
  className?: string;
}

const styles = {
  soft: {
    box: "size-11 rounded-[10px] bg-green-500/12 text-green-ink",
    weekday: "type-ui-10-tight font-bold",
    day: "type-ui-16-tight",
  },
  solid: {
    box: "h-13 w-12 rounded-[12px] bg-green-500 text-white",
    weekday: "type-ui-10 font-bold",
    day: "type-ui-20-26",
  },
  lg: {
    box: "h-14 w-13 rounded-[12px] bg-green-500/12 text-green-ink",
    weekday: "type-ui-11-16 font-semibold",
    day: "type-ui-20",
  },
};

export function DateBadge({ weekday, day, variant = "soft", className }: DateBadgeProps) {
  const s = styles[variant];
  return (
    <span
      className={cn(
        "flex shrink-0 flex-col items-center justify-center whitespace-nowrap",
        s.box,
        className,
      )}
    >
      <span className={s.weekday}>{weekday}</span>
      <span className={cn("font-semibold", s.day)}>{day}</span>
    </span>
  );
}
