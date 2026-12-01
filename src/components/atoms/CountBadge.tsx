import { cn } from "@/lib/utils";

// Figma "Message alert": teal pill with the unread count.
// md: 31x24, 14px (inbox rows). sm: 12px text, 12px/4px padding, 20px tall (Messages dock).
export interface CountBadgeProps {
  count: number;
  size?: "sm" | "md";
}

export function CountBadge({ count, size = "md" }: CountBadgeProps) {
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-[20px] bg-unread text-white",
        size === "md"
          ? "h-6 w-7.75 type-paragraph-sm"
          : "px-3 py-1 type-paragraph-xs leading-none!",
      )}
    >
      {count}
    </span>
  );
}
