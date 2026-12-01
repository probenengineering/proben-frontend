"use server";

import { errorMessage } from "@/lib/auth/api";

import { messaging } from "./api";
import type { ActionResult } from "./types";

// Server actions behind "New announcement" (Figma 137:42958) and the announcement card
// (137:43305): audience preview, publish, and acknowledge. The backend checks
// messaging.announcements.send, the audience scope and the large-audience rule.

/** One audience slice: a home, a role, or {} for everyone (provider-wide senders only). */
export interface AudienceSegment {
  homeId?: string;
  roleId?: string;
}

export interface AudiencePreview {
  recipientCount: number;
  blocked: boolean;
  requiresConfirmation: boolean;
}

const clean = (segments: AudienceSegment[]) =>
  segments.map((s) => ({
    homeId: s.homeId ? String(s.homeId) : undefined,
    roleId: s.roleId ? String(s.roleId) : undefined,
  }));

/** POST /announcements/preview: how many people it reaches, and whether it needs confirming. */
export async function previewAudience(
  segments: AudienceSegment[],
): Promise<ActionResult<AudiencePreview>> {
  try {
    const result = await messaging<Partial<AudiencePreview>>("/announcements/preview", {
      body: { segments: clean(segments) },
    });
    return {
      ok: true,
      data: {
        recipientCount: result.recipientCount ?? 0,
        blocked: !!result.blocked,
        requiresConfirmation: !!result.requiresConfirmation,
      },
    };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

export interface PublishInput {
  segments: AudienceSegment[];
  title: string;
  body: string;
  requiresAck: boolean;
  confirmLargeAudience?: boolean;
  /** Generated once in the browser and reused on retry, so nothing posts twice. */
  clientMessageId: string;
}

/** POST /announcements, then the channel it landed in (GET /messages/{messageId}). */
export async function publishAnnouncement(
  input: PublishInput,
): Promise<ActionResult<{ conversationId: string | null; recipients: number }>> {
  try {
    const posted = await messaging<{
      messageId: string;
      reach?: { recipients?: number };
      acknowledgement?: { recipients?: number } | null;
    }>("/announcements", {
      body: {
        segments: clean(input.segments),
        title: String(input.title).trim(),
        body: String(input.body).trim(),
        requiresAck: !!input.requiresAck,
        repliesEnabled: false,
        confirmLargeAudience: input.confirmLargeAudience || undefined,
        clientMessageId: String(input.clientMessageId),
      },
    });
    const message = await messaging<{ conversationId?: string }>(
      `/messages/${encodeURIComponent(posted.messageId)}`,
    ).catch(() => null);
    return {
      ok: true,
      data: {
        conversationId: message?.conversationId ?? null,
        recipients: posted.reach?.recipients ?? posted.acknowledgement?.recipients ?? 0,
      },
    };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/** POST /messages/{id}/acknowledge ("Got it"). */
export async function acknowledgeAnnouncement(messageId: string): Promise<ActionResult<undefined>> {
  try {
    await messaging(`/messages/${encodeURIComponent(String(messageId))}/acknowledge`, { body: {} });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
