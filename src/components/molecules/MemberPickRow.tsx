import type { ReactNode } from "react";

import { Icon, InitialsAvatar } from "@/components/atoms";
import { cn } from "@/lib/utils";

// A person row (Figma "Member Select Row" 137:36260 / picked 137:36266): 8px padding, 10px
// radius, 12px gap; green-wash when picked. 40px avatar, name Inter Medium 14 ink over "Role ·
// Home" (12 black-60, 2px apart). Pickable rows end in an 18px box (1.5px checkbox-line border,
// 5px radius), or Figma's 24px dark tick-square once picked. Without `onToggle` it's a plain row
// (group info members, 137:40962) with an optional `trailing` label, e.g. "Admin".
export interface MemberPickRowProps {
  name: string;
  detail?: string;
  picked?: boolean;
  disabled?: boolean;
  onToggle?: () => void;
  trailing?: ReactNode;
}

const ROW = "flex w-full items-center gap-3 rounded-[10px] p-2 text-left";

function Person({ name, detail }: Pick<MemberPickRowProps, "name" | "detail">) {
  return (
    <>
      <InitialsAvatar name={name} size={40} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate type-ui-14-17 font-medium text-ink">{name}</span>
        {detail && <span className="truncate type-ui-12-15 text-black-60">{detail}</span>}
      </span>
    </>
  );
}

export function MemberPickRow({
  name,
  detail,
  picked,
  disabled,
  onToggle,
  trailing,
}: MemberPickRowProps) {
  if (!onToggle) {
    return (
      <div className="flex w-full items-center gap-2">
        <div className={cn(ROW, "min-w-0 flex-1")}>
          <Person name={name} detail={detail} />
        </div>
        {trailing}
      </div>
    );
  }
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={!!picked}
      aria-label={detail ? `${name}, ${detail}` : name}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        ROW,
        "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green-cta/40 disabled:opacity-60",
        picked ? "bg-green-wash" : "enabled:hover:bg-white-200",
      )}
    >
      <Person name={name} detail={detail} />
      {picked ? (
        <Icon
          name="tick-square-24"
          size={24}
          className="duration-150 motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:fade-in"
        />
      ) : (
        // Centred in the same 24px slot so rows don't shift when ticked.
        <span className="flex size-6 items-center justify-center">
          <span className="size-4.5 rounded-[5px] border-[1.5px] border-checkbox-line bg-white" />
        </span>
      )}
    </button>
  );
}
