import type { ReactNode } from "react";

import {
  ConversationHeader,
  type ConversationHeaderProps,
  EventPill,
} from "@/components/molecules";

import { ChatComposer } from "./ChatComposer";

// Figma: an open chat (137:37942 group, 137:41304 direct). Header, the messages (scrolling), the
// message box. The thread (children) shows its own "Today" pill and intro when it's empty.
export interface ConversationProps {
  name: string;
  avatarSrc?: string;
  avatar?: ConversationHeaderProps["avatar"];
  group?: boolean;
  /** Under the name: "4 members · You, John…" or "Nurse · Maryland Home". */
  subtitle?: string;
  /** Beside "more", e.g. "Add members". */
  action?: ReactNode;
  /** Where "more" and the name go (profile panel or group info). */
  profileHref: string;
  /** The message thread. */
  children?: ReactNode;
  /** Show the attach buttons (messaging.attachments.send and the provider allows files). */
  canAttach?: boolean;
  /** Message box placeholder (groups: "Message <group>"). */
  placeholder?: string;
  /**
   * Replies are off and you can't post (members of an "Only admins can post" group, announcement
   * recipients): this note shows where the message box was. No Figma frame; uses the event pill.
   */
  readOnlyNote?: string;
}

export function Conversation({
  name,
  avatarSrc,
  avatar,
  group,
  subtitle,
  action,
  profileHref,
  children,
  canAttach = true,
  placeholder,
  readOnlyNote,
}: ConversationProps) {
  return (
    <section className="flex h-full w-full flex-col items-center pb-5">
      <ConversationHeader
        name={name}
        avatarSrc={avatarSrc}
        avatar={avatar}
        group={group}
        subtitle={subtitle}
        action={action}
        moreHref={profileHref}
      />
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto">{children}</div>
      {readOnlyNote ? (
        <div className="flex w-full justify-center px-5 pt-3">
          <EventPill>{readOnlyNote}</EventPill>
        </div>
      ) : (
        <div className="w-full px-5">
          <ChatComposer canAttach={canAttach} placeholder={placeholder} />
        </div>
      )}
    </section>
  );
}
