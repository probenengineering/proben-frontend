"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { startDirectChat } from "@/lib/messaging/actions";
import { showToast } from "@/lib/toast";

/**
 * "Message" on a person (Home team card, All staff row, staff profile): opens the one-to-one chat
 * with them, creating it the first time, then goes to it. The current screen stays until the chat
 * is ready; `startingWith` is whose chat is opening, so only that button shows it's busy.
 */
export function useStartChat() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<string | null>(null);

  /** `onStarted` runs once the chat exists, just before going to it (e.g. to close a dialog). */
  const startChat = (staffId: string, onStarted?: () => void) => {
    if (pending) return;
    setTarget(staffId);
    startTransition(async () => {
      const result = await startDirectChat(staffId);
      if (!result.ok) return void showToast("error", result.error);
      onStarted?.();
      router.push(`/messages/${encodeURIComponent(result.data.id)}`);
    });
  };

  return { startChat, startingWith: pending ? target : null };
}
