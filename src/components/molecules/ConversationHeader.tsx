"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Avatar, type AvatarProps, Icon } from "@/components/atoms";

// Top bar of an open chat (Figma 137:38255 group, 137:41618 direct): 72px, black-10 bottom line,
// 24px × 16px padding, 12px gaps. 40px avatar (groups: their photo, else a plain group-avatar circle), the name
// (Inter Semi Bold 15/18 ink) over a line (12/15 black-60: "4 members · You, John…" or "Nurse ·
// Maryland Home"), an optional action ("Add members"), then "more". The avatar and name open
// the same place as "more" (profile panel or group info). Phones: a back arrow first (not in
// Figma). Figma's call and video buttons are left out on request (no calling service yet).
export interface ConversationHeaderProps {
  name: string;
  avatarSrc?: string;
  /** Initials and colour when there's no photo. */
  avatar?: Pick<AvatarProps, "initials" | "color">;
  /** Groups: Figma's plain circle instead of initials. */
  group?: boolean;
  subtitle?: string;
  action?: ReactNode;
  /** Where "more" (and the name) go: the profile panel or group info. */
  moreHref: string;
  /** Where the phone back arrow goes, e.g. the chat list. */
  backHref?: string;
}

export function ConversationHeader({
  name,
  avatarSrc,
  avatar,
  group,
  subtitle,
  action,
  moreHref,
  backHref = "/messages",
}: ConversationHeaderProps) {
  const label = group ? "Group info" : "View profile";
  return (
    <div className="flex h-18 w-full shrink-0 items-center gap-3 border-b border-black-10 px-6 py-4">
      <Link href={backHref} aria-label="Back to chats" className="flex md:hidden">
        <Icon name="arrow-right" size={20} className="rotate-180" />
      </Link>
      <Link href={moreHref} aria-label={label} className="flex min-w-0 flex-1 items-center gap-3">
        {group && !avatarSrc ? (
          <span aria-hidden className="size-10 shrink-0 rounded-full bg-group-avatar" />
        ) : (
          <Avatar src={avatarSrc} {...avatar} />
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate type-ui-15-18 font-semibold text-ink">{name}</span>
          {subtitle && <span className="truncate type-ui-12-15 text-black-60">{subtitle}</span>}
        </span>
      </Link>
      {action}
      <Link href={moreHref} aria-label={label} className="shrink-0">
        <Icon name="more-circle" />
      </Link>
    </div>
  );
}
