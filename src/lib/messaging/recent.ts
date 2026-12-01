import "server-only";

import { getCurrentUser } from "@/lib/auth/user";
import type { ChatPreviewData } from "@/lib/chat-types";

import { listConversations, lookupNames } from "./api";
import type { ChatTarget } from "./inbox";
import { avatarFor, toChatPreview } from "./mappers";
import type { ApiConversation } from "./types";

export interface RecentChats {
  /** The people in your most recent chats (newest message first, no repeats). */
  people: ChatTarget[];
  /** The newest conversations with a message, as chat list rows. */
  chats: ChatPreviewData[];
}

const EMPTY: RecentChats = { people: [], chats: [] };

/**
 * For the dashboard's Messages dock: the last `people` people you messaged (pill avatars) and the
 * last `chats` conversations (open panel). Empty when signed out or when chats can't be loaded;
 * never redirects.
 */
export async function loadRecentChats(people = 3, chats = 4): Promise<RecentChats> {
  try {
    return await recentChats(people, chats);
  } catch {
    return EMPTY;
  }
}

/** Just the people, e.g. for avatars. */
export async function loadRecentContacts(limit = 3): Promise<ChatTarget[]> {
  return (await loadRecentChats(limit, 0)).people;
}

async function recentChats(peopleLimit: number, chatLimit: number): Promise<RecentChats> {
  const me = await getCurrentUser();
  if (!me) return EMPTY;
  const conversations = await listConversations().catch(() => [] as ApiConversation[]);
  const latest = (c: ApiConversation) => Date.parse(c.lastMessageAt ?? c.updatedAt ?? "") || 0;
  const recent = conversations.filter((c) => c.lastMessage).sort((a, b) => latest(b) - latest(a));

  const people: string[] = [];
  for (const c of recent) {
    if (people.length >= peopleLimit) break;
    for (const id of c.participants) {
      if (id !== me.id && !people.includes(id)) people.push(id);
    }
  }
  const chosen = people.slice(0, peopleLimit);
  const shown = recent.slice(0, chatLimit);

  // Names for the pill avatars, the chat titles and group senders, in one lookup.
  const ids = new Set(chosen);
  for (const c of shown) {
    c.participants.forEach((id) => ids.add(id));
    if (c.lastMessage?.senderId) ids.add(c.lastMessage.senderId);
  }
  const names = await lookupNames([...ids]);

  return {
    people: chosen.map((id) => {
      const name = names[id] ?? "Unknown";
      return { id, name, avatar: avatarFor(id, name) };
    }),
    chats: shown.map((c) => toChatPreview(c, names, me.id)),
  };
}
