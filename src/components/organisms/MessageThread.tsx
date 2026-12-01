"use client";

import { useEffect, useRef, useState } from "react";

import { ChatIntro, EventPill, type MessageAction } from "@/components/molecules";
import { useChat } from "@/lib/chat-store";
import type { ChatMessageData } from "@/lib/chat-types";
import type { AnnouncementInfo } from "@/lib/messaging/announcement-cards";
import { copyText } from "@/lib/clipboard";
import { showToast } from "@/lib/toast";

import { DeleteMessageDialog } from "./DeleteMessageDialog";
import { ForwardMessageDialog } from "./ForwardMessageDialog";
import { ThreadEntry } from "./ThreadEntry";

// Messages in an open chat, grouped by day under a "Today" pill (Figma 137:38262: 24px padding,
// 12px gaps, centred pills); system events are pills too. While nobody has written anything,
// `intro` shows under them ("Say hello to your new group 👋"). Reply → reply bar in the message
// box; Edit → inline editor; Copy → clipboard + toast; Delete / Forward → their dialogs. Scrolls
// to the newest message when one arrives; scrolling to the top loads older messages.
export interface MessageThreadProps {
  intro?: { title: string; text: string };
  /** Groups with manager settings: the pill under "created the group" (137:40300). */
  settingsLine?: string;
  /** Announcement channels: card details by message id (137:43625). */
  announcements?: Record<string, AnnouncementInfo>;
}

export function MessageThread({ intro, settingsLine, announcements }: MessageThreadProps) {
  const { days, edit, remove, toggleReaction, setReplyTo, forward, targets, hasMore, loadOlder } =
    useChat();
  const [dialog, setDialog] = useState<{ action: MessageAction; message: ChatMessageData } | null>(
    null,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const start = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const newestId = days.at(-1)?.messages.at(-1)?.id;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [newestId]);

  useEffect(() => {
    const marker = start.current;
    if (!marker || !hasMore) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && loadOlder());
    observer.observe(marker);
    return () => observer.disconnect();
  }, [hasMore, loadOlder]);

  const handle = (action: MessageAction, message: ChatMessageData) => {
    if (action === "reply") return setReplyTo(message);
    if (action === "edit") return setEditingId(message.id);
    if (action === "copy") {
      const text = message.text ?? message.attachment?.name ?? "";
      copyText(text)
        .then(() => showToast("success", "Message copied"))
        .catch(() => showToast("error", "Couldn’t copy the message"));
      return;
    }
    setDialog({ action, message });
  };
  const close = (open: boolean) => !open && setDialog(null);

  const written = days.some((d) => d.messages.some((m) => !m.event));

  return (
    // 22px between days (earlier chat frames); 12px within a day (137:38262).
    <div className="flex w-full flex-1 flex-col gap-5.5 py-6">
      <div ref={start} />
      {days.length === 0 && (
        <section className="flex flex-col items-center gap-3">
          <EventPill>Today</EventPill>
          {intro && <ChatIntro {...intro} />}
        </section>
      )}
      {days.map((day, i) => (
        <section key={day.label} className="flex w-full flex-col gap-3">
          <div className="flex justify-center px-6">
            <EventPill>{day.label}</EventPill>
          </div>
          <div className="flex w-full flex-col gap-3">
            {day.messages.map((message) => (
              <ThreadEntry
                key={message.id}
                message={message}
                announcement={announcements?.[message.id]}
                settingsLine={settingsLine}
                editing={editingId === message.id}
                onAction={(action) => handle(action, message)}
                onReact={(emoji) => toggleReaction(message.id, emoji)}
                onEditSave={(text) => {
                  if (text.trim() && text !== message.text) edit(message.id, text.trim());
                  setEditingId(null);
                }}
                onEditCancel={() => setEditingId(null)}
              />
            ))}
            {!written && intro && i === days.length - 1 && <ChatIntro {...intro} />}
          </div>
        </section>
      ))}
      <div ref={end} />

      <DeleteMessageDialog
        message={dialog?.action === "delete" ? dialog.message : null}
        onOpenChange={close}
        onConfirm={() => dialog && remove(dialog.message.id)}
      />
      <ForwardMessageDialog
        message={dialog?.action === "forward" ? dialog.message : null}
        targets={targets}
        onOpenChange={close}
        onConfirm={(ids) => dialog && forward(dialog.message.id, ids)}
      />
    </div>
  );
}
