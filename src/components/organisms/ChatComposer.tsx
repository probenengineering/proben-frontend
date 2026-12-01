"use client";

import { useState } from "react";

import { MessageComposer } from "@/components/molecules";
import { useChat } from "@/lib/chat-store";
import { sizeLabel } from "@/lib/messaging/mappers";

// The message box wired to the chat: sends text, shows the reply being written, and keeps picked
// files in the box until they're sent or removed. On Send each file goes as its own message (the
// typed text as the first one's caption) and the box clears.
export interface ChatComposerProps {
  /** Show the attach buttons (hidden when this person may not send files). */
  canAttach?: boolean;
  placeholder?: string;
}

export function ChatComposer({ canAttach = true, placeholder }: ChatComposerProps) {
  const { send, sendFile, replyTo, setReplyTo, maxLength } = useChat();
  const [files, setFiles] = useState<{ id: string; file: File }[]>([]);

  return (
    <MessageComposer
      onSend={(text) => {
        // One message per file (a message shows one attachment); the text goes with the first.
        if (files.length === 0) return void send(text);
        files.forEach(({ file }, i) => sendFile(file, i === 0 ? text : ""));
        setFiles([]);
      }}
      onAttach={(file) => setFiles((current) => [...current, { id: crypto.randomUUID(), file }])}
      files={files.map(({ id, file }) => ({ id, name: file.name, size: sizeLabel(file.size) }))}
      onRemoveFile={(id) => setFiles((current) => current.filter((f) => f.id !== id))}
      maxLength={maxLength}
      canAttach={canAttach}
      placeholder={placeholder}
      reply={
        replyTo
          ? { author: replyTo.author, text: replyTo.text ?? replyTo.attachment?.name ?? "" }
          : undefined
      }
      onCancelReply={() => setReplyTo(null)}
    />
  );
}
