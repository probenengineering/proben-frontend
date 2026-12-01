import { Icon, type IconName } from "@/components/atoms";
import { cn } from "@/lib/utils";

// Figma component "Toast" (Property 1 = Failed / Success). The icon is a status icon, not a close button.
const variants = {
  error: { className: "bg-error", icon: "close-circle" },
  success: { className: "bg-success-toast", icon: "tick-circle" },
} satisfies Record<string, { className: string; icon: IconName }>;

export interface ToastProps {
  /** "notice": the dark confirmation toast, e.g. "Group created · 3 members notified". */
  variant: keyof typeof variants | "notice";
  message: string;
  className?: string;
}

export function Toast({ variant, message, className }: ToastProps) {
  if (variant === "notice") {
    // Figma "Group created" toast (137:38274): ink, 12px radius, 16 × 12 padding, Inter Medium
    // 13/16 white with "✓" in the text (no icon), as wide as its text, centred.
    return (
      <div
        className={cn(
          "mx-auto w-fit max-w-full rounded-[12px] bg-ink px-4 py-3 type-ui-13-16 font-medium whitespace-pre-wrap text-white",
          className,
        )}
      >
        {`✓  ${message}`}
      </div>
    );
  }
  return (
    <div
      className={cn(
        // Figma radius is 12px; there is no radius token for it yet.
        "flex w-full items-center gap-2.5 overflow-clip rounded-[12px] p-2.5 text-white",
        variants[variant].className,
        className,
      )}
    >
      <p className="min-w-0 flex-1 type-paragraph-sm">{message}</p>
      <Icon name={variants[variant].icon} size={24} />
    </div>
  );
}
