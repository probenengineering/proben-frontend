"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import {
  type AudienceSegment,
  previewAudience,
  publishAnnouncement,
} from "@/lib/messaging/announcements";
import type { GroupManagerSetup } from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

const ALL = "all";
const MANAGERS = "managers";

/**
 * "New announcement" (Figma 137:42958): Send to (All staff for provider-wide senders, your homes,
 * Managers), title, message and "Require acknowledgement" (on). Posting previews the audience
 * first: nobody → an error; a large audience → `confirm` asks "Send to n staff?" (no Figma frame).
 * Then it posts, opens the announcement channel and shows "Announcement posted · n staff notified".
 */
export function useNewAnnouncement(
  setup: GroupManagerSetup | null,
  canSendToAll: boolean,
  onDone: () => void,
) {
  const router = useRouter();
  const firstHome = setup?.primaryHome?.id ?? setup?.homes[0]?.id;
  // Until you pick one: your primary home (or All staff), even if homes load after it opens.
  const [picked, setAudience] = useState("");
  const audience = picked || firstHome || (canSendToAll ? ALL : "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [requiresAck, setRequiresAck] = useState(true);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [posting, startPosting] = useTransition();
  // One id per announcement, reused if posting is retried.
  const clientMessageId = useRef(crypto.randomUUID());

  const options = [
    ...(canSendToAll ? [{ id: ALL, label: "All staff" }] : []),
    ...(setup?.homes ?? []).map((h) => ({ id: h.id, label: h.name })),
    ...(setup?.managerRoleIds.length ? [{ id: MANAGERS, label: "Managers" }] : []),
  ];
  const segments: AudienceSegment[] =
    audience === ALL
      ? [{}]
      : audience === MANAGERS
        ? (setup?.managerRoleIds ?? []).map((roleId) => ({ roleId }))
        : [{ homeId: audience }];
  const ready = !!audience && !!title.trim() && !!body.trim();

  const publish = (confirmLargeAudience: boolean) =>
    startPosting(async () => {
      const result = await publishAnnouncement({
        segments,
        title,
        body,
        requiresAck,
        confirmLargeAudience,
        clientMessageId: clientMessageId.current,
      });
      if (!result.ok) return void showToast("error", result.error);
      setConfirm(null);
      onDone();
      if (result.data.conversationId) {
        router.push(`/messages/${encodeURIComponent(result.data.conversationId)}`);
      } else router.refresh();
      const n = result.data.recipients;
      showToast("notice", `Announcement posted · ${n} staff notified`);
    });

  const post = () => {
    if (!ready || posting) return;
    startPosting(async () => {
      const preview = await previewAudience(segments);
      if (!preview.ok) return void showToast("error", preview.error);
      if (preview.data.blocked || preview.data.recipientCount === 0) {
        return void showToast(
          "error",
          "Nobody would get this announcement. Pick another audience.",
        );
      }
      if (preview.data.requiresConfirmation) return void setConfirm(preview.data.recipientCount);
      publish(false);
    });
  };

  return {
    options,
    audience,
    setAudience,
    title,
    setTitle,
    body,
    setBody,
    requiresAck,
    setRequiresAck,
    ready,
    posting,
    post,
    confirm,
    cancelConfirm: () => setConfirm(null),
    confirmSend: () => publish(true),
  };
}
