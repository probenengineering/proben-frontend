import "server-only";

import { messaging } from "./api";

// What an announcement card shows (Figma 137:43305): chat messages carry the text but not the
// title or acknowledgement counts, so these come from the announcement lists (the ones you sent
// and the ones addressed to you), matched on messageId.

export interface AnnouncementInfo {
  title: string;
  senderId: string;
  requiresAck: boolean;
  /** "0 of 23 acknowledged" (senders see the counts). */
  acknowledged?: number;
  recipients?: number;
  /** You already tapped "Got it". */
  acknowledgedByMe: boolean;
}

interface ApiAnnouncement {
  title?: string;
  senderId?: string;
  messageId?: string;
  requiresAck?: boolean;
  reach?: { recipients?: number; acknowledged?: number | null };
  acknowledgement?: { recipients?: number; acknowledged?: number } | null;
  myReceipt?: { acknowledgedAt?: string | null } | null;
}

const LIMIT = 50;

const list = (path: string) =>
  messaging<ApiAnnouncement[] | { items?: ApiAnnouncement[] }>(path)
    .then((r) => (Array.isArray(r) ? r : (r.items ?? [])))
    .catch(() => [] as ApiAnnouncement[]);

/** Announcement details by messageId (announcement channels only). */
export async function loadAnnouncementCards(): Promise<Record<string, AnnouncementInfo>> {
  const [sent, received] = await Promise.all([
    list(`/announcements/sent?limit=${LIMIT}`),
    list(`/announcements?limit=${LIMIT}`),
  ]);
  const cards: Record<string, AnnouncementInfo> = {};
  for (const a of [...received, ...sent]) {
    if (!a.messageId || !a.title) continue;
    cards[a.messageId] = {
      title: a.title,
      senderId: a.senderId ?? "",
      requiresAck: !!a.requiresAck,
      acknowledged: a.acknowledgement?.acknowledged ?? a.reach?.acknowledged ?? undefined,
      recipients: a.acknowledgement?.recipients ?? a.reach?.recipients,
      acknowledgedByMe: !!a.myReceipt?.acknowledgedAt,
    };
  }
  return cards;
}
