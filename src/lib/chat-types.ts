import type { AvatarProps } from "@/components/atoms";

// Shapes the chat components draw: messages in a thread and rows in the chat list.
// Built from the messaging API by src/lib/messaging/mappers.ts.

export type ChatAvatar = Pick<AvatarProps, "src" | "color" | "initials">;

export interface Reaction {
  emoji: string;
  count: number;
  /** The signed-in user reacted with this emoji. */
  mine?: boolean;
}

export interface ChatMessageData {
  id: string;
  author: string;
  avatar: ChatAvatar;
  time: string;
  /** Can be left out for a file-only message. */
  text?: string;
  /** href downloads the file (see src/app/api/files). */
  attachment?: { name: string; size: string; href?: string };
  reactions?: Reaction[];
  /** The message this one replies to. */
  replyTo?: { author: string; text: string; avatar: ChatAvatar };
  /** Sent by the signed-in user: they can edit and delete it. */
  mine?: boolean;
  /** Still being sent. */
  pending?: boolean;
  /** A system event ("Alison created the group …"): shown as a grey pill, not a message. */
  event?: string;
  /** The system event's type, e.g. "group_created" (the group settings pill goes under it). */
  eventType?: string;
  /** Announcement channels: draw this message as an announcement card (Figma 137:43625). */
  announcement?: AnnouncementInfo;
}

/** What an announcement card shows (Figma 137:43305), from the message's announcement fields. */
export interface AnnouncementInfo {
  title: string;
  requiresAck: boolean;
  /** "0 of 23 acknowledged" (senders see the counts). */
  acknowledged?: number;
  recipients?: number;
  /** You already tapped "Got it". */
  acknowledgedByMe: boolean;
}

export interface MessageDay {
  label: string;
  messages: ChatMessageData[];
}

export type ChatAvatarData = Pick<AvatarProps, "src" | "color" | "status" | "ring" | "initials">;

export interface ChatPreviewData {
  id: string;
  name: string;
  preview: string;
  /** "3m" when loaded. */
  time: string;
  /** When `time` counts from (ISO), so open lists can keep it current. */
  timeAt?: string;
  timeVariant?: "default" | "caption";
  unread?: number;
  /** One avatar, or two for a group. */
  avatar: ChatAvatarData | [ChatAvatarData, ChatAvatarData];
  href?: string;
}

export interface ChatSectionData {
  title: string;
  arrow: "up" | "down";
  collapsed?: boolean;
  chats: ChatPreviewData[];
}
