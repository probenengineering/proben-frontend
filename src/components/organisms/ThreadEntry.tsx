"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  AnnouncementCard,
  ChatMessage,
  EventPill,
  type MessageAction,
} from "@/components/molecules";
import type { ChatMessageData } from "@/lib/chat-types";
import type { AnnouncementInfo } from "@/lib/messaging/announcement-cards";
import { acknowledgeAnnouncement } from "@/lib/messaging/announcements";
import { showToast } from "@/lib/toast";

// One item in a chat thread: a system event pill (plus the group settings pill under "created
// the group", Figma 137:40300), an announcement card (137:43625, with "Got it" for recipients),
// or a normal message.
export interface ThreadEntryProps {
  message: ChatMessageData;
  /** Announcement channels: this message's title and acknowledgement counts. */
  announcement?: AnnouncementInfo;
  /** "Settings: everyone can post · Linked to Maryland Home". */
  settingsLine?: string;
  editing: boolean;
  onAction: (action: MessageAction) => void;
  onReact: (emoji: string) => void;
  onEditSave: (text: string) => void;
  onEditCancel: () => void;
}

const centred = "flex justify-center px-6";

export function ThreadEntry({
  message,
  announcement,
  settingsLine,
  editing,
  onAction,
  onReact,
  onEditSave,
  onEditCancel,
}: ThreadEntryProps) {
  const router = useRouter();
  const [acked, setAcked] = useState(false);
  const [acking, startAcking] = useTransition();

  if (message.event) {
    return (
      <>
        <div className={centred}>
          <EventPill>{message.event}</EventPill>
        </div>
        {settingsLine && message.eventType === "group_created" && (
          <div className={centred}>
            <EventPill>{settingsLine}</EventPill>
          </div>
        )}
      </>
    );
  }

  if (announcement) {
    const done = announcement.acknowledgedByMe || acked;
    const acknowledge = () =>
      startAcking(async () => {
        const result = await acknowledgeAnnouncement(message.id);
        if (!result.ok) return void showToast("error", result.error);
        setAcked(true);
        router.refresh();
      });
    return (
      <div className={centred}>
        <AnnouncementCard
          title={announcement.title}
          body={message.text}
          author={message.author}
          time={message.time}
          acknowledged={message.mine ? announcement.acknowledged : undefined}
          recipients={message.mine ? announcement.recipients : undefined}
          canAcknowledge={!message.mine && announcement.requiresAck && !done}
          acknowledgedByMe={!message.mine && done}
          acknowledging={acking}
          onAcknowledge={acknowledge}
        />
      </div>
    );
  }

  return (
    <ChatMessage
      {...message}
      editing={editing}
      onAction={onAction}
      onReact={onReact}
      onEditSave={onEditSave}
      onEditCancel={onEditCancel}
    />
  );
}
