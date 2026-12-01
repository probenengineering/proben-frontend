"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Avatar, type AvatarProps, Icon } from "@/components/atoms";
import { AvatarPair, DockChatRow } from "@/components/molecules";
import type { ChatPreviewData } from "@/lib/chat-types";
import { cn } from "@/lib/utils";

// Floating "Messages" dock (bottom right of the dashboard), white, white-400 border, 26px radius.
// Closed (Figma 60:10017): 233px pill — send icon, label, up to three overlapping 24px avatars of
// people recently messaged and an up arrow. Open (143:48316): 304px panel — the same header with
// a down arrow, then the latest chats (DockChatRow). The pill opens it; the header, Escape or a
// click outside closes it. With no chats there's nothing to open, so the pill links to /messages.
export interface MessagesDockProps {
  avatars: Pick<AvatarProps, "src" | "color" | "initials" | "alt">[];
  chats: ChatPreviewData[];
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

function Label() {
  return (
    <span className="flex items-center gap-2.5 type-title-sm font-medium text-black">
      <Icon name="send-2-16" size={16} />
      Messages
    </span>
  );
}

function PillAvatars({ avatars }: Pick<MessagesDockProps, "avatars">) {
  return (
    <span className="flex items-center">
      {avatars.map((avatar, i) => (
        <Avatar
          key={avatar.src ?? i}
          size="sm"
          {...avatar}
          className={cn(i < avatars.length - 1 && "-mr-2")}
        />
      ))}
    </span>
  );
}

export function MessagesDock({ avatars, chats, className }: MessagesDockProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const shell = "flex flex-col overflow-hidden border border-white-400 bg-white";

  if (!chats.length) {
    return (
      <Link
        href="/messages"
        className={cn(
          shell,
          "w-58.25 rounded-[26px] py-2 pr-2 pl-4 transition-shadow hover:shadow-sm",
          className,
        )}
      >
        <span className="flex items-center justify-between">
          <Label />
          <span className="flex items-center gap-1">
            <PillAvatars avatars={avatars} />
            <Icon name="arrow-down" size={16} className="-scale-y-100" />
          </span>
        </span>
      </Link>
    );
  }

  return (
    <motion.div
      ref={ref}
      layout
      transition={{ layout: { duration: 0.28, ease: EASE } }}
      style={{ borderRadius: 26 }}
      className={cn(
        shell,
        open ? "w-76 gap-3 px-4 pt-3 pb-2" : "w-58.25 py-2 pr-2 pl-4",
        "max-w-[calc(100vw-2.25rem)]",
        className,
      )}
    >
      <motion.button
        layout="position"
        type="button"
        aria-expanded={open}
        aria-controls="messages-dock-list"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        <Label />
        <span className="flex items-center gap-1">
          {!open && <PillAvatars avatars={avatars} />}
          {/* Figma: arrow-down, flipped vertically while closed. */}
          <Icon
            name="arrow-down"
            size={16}
            className={cn("transition-transform duration-200", !open && "-scale-y-100")}
          />
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id="messages-dock-list"
            layout="position"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2, delay: 0.08 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            className="flex w-full flex-col gap-2"
          >
            {chats.map((chat) => (
              <li key={chat.id}>
                <DockChatRow
                  avatar={
                    Array.isArray(chat.avatar) ? (
                      <AvatarPair first={chat.avatar[0]} second={chat.avatar[1]} />
                    ) : (
                      <Avatar {...chat.avatar} />
                    )
                  }
                  name={chat.name}
                  preview={chat.preview}
                  time={chat.time}
                  unread={chat.unread}
                  href={chat.href ?? `/messages/${chat.id}`}
                />
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
