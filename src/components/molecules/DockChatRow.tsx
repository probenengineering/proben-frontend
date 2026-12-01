import Link from "next/link";
import type { ReactNode } from "react";

import { CountBadge, LinkPendingTint } from "@/components/atoms";

// One chat in the open Messages dock (Figma 143:48324): 40px avatar, name (14 medium) over the
// last message (12 medium, cut off with …), and on the right the time above the small unread
// badge. Smaller text than the inbox's ChatListItem. Opens the chat.
export interface DockChatRowProps {
  /** An <Avatar /> or, for groups, an <AvatarPair />. */
  avatar: ReactNode;
  name: string;
  preview: string;
  time: string;
  unread?: number;
  href: string;
}

export function DockChatRow({ avatar, name, preview, time, unread, href }: DockChatRowProps) {
  return (
    <Link
      href={href}
      className="group relative isolate flex w-full items-end gap-2 py-3 outline-none"
    >
      {/* Hover / focus / just-clicked tint, bleeding 8px past the row like the inbox. */}
      <span
        aria-hidden
        className="absolute -inset-x-2 inset-y-0 -z-10 rounded-[8px] bg-white-200 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
      <LinkPendingTint className="-inset-x-2 rounded-[8px]" />
      <span className="flex min-w-0 flex-1 items-center gap-3">
        {avatar}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="type-paragraph-sm font-medium text-grey-900">{name}</span>
          <span className="truncate type-paragraph-xs font-medium text-grey-700">{preview}</span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end justify-between self-stretch">
        <span className="type-paragraph-xs whitespace-nowrap text-black">{time}</span>
        {unread ? <CountBadge count={unread} size="sm" /> : null}
      </span>
    </Link>
  );
}
