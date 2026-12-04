import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";

import { ApiError, errorMessage } from "@/lib/auth/api";
import { can, canPersonally, PERMISSIONS } from "@/lib/auth/permissions";
import { sessionEnded } from "@/lib/auth/session";
import { type CurrentUser, getCurrentUser } from "@/lib/auth/user";
import type { ChatAvatar } from "@/lib/chat-types";

import {
  getConversation,
  getFilterCatalog,
  getMessages,
  getSettings,
  listConversations,
  lookupNames,
} from "./api";
import {
  DEFAULT_FILTERS,
  filtersToSearch,
  type InboxFilters,
  isFiltered,
  orderChats,
  toApiQuery,
} from "./filters";
import { type ChatDetails, loadChatDetails } from "./chat-details";
import { avatarFor, conversationTitle, type InboxSections, toInboxSections } from "./mappers";
import { eventStaffIds } from "./system-events";
import type {
  ApiConversation,
  FilterCatalog,
  MessagePage,
  MessagingSettings,
  NameMap,
} from "./types";

// Loads what the /messages pages show. Signed out → /sign-in. Unknown chat → 404.

export interface ChatTarget {
  id: string;
  name: string;
  avatar: ChatAvatar;
}

export interface Inbox extends InboxSections {
  me: CurrentUser;
  /** Every chat, for "Forward to". */
  targets: ChatTarget[];
  names: NameMap;
  /** The search, filters and ordering applied to the chat list. */
  filters: InboxFilters;
  /** Teams, homes and roles to filter by; null without directory permission. */
  catalog: FilterCatalog | null;
  /** Why no chats show, e.g. messaging isn't enabled for this account, or nothing matches. */
  error?: string;
  /**
   * The inbox + menu: New chat (messaging.use), Create new group (messaging.groups.create);
   * `manage` (messaging.groups.manage) adds the manager settings and filters to Create a group.
   */
  canStart: {
    chat: boolean;
    group: boolean;
    manage: boolean;
    /**
     * messaging.announcements.send and the provider has announcements on (GET /settings
     * announcementsEnabled): New announcement. `announceAll` = provider-wide ("All staff").
     */
    announce: boolean;
    announceAll: boolean;
  };
}

const EMPTY: InboxSections = { sections: [], groupSections: [], announcementSections: [] };

// Announcements switched off for the provider: posting fails ("Announcements are not enabled for
// your organisation"), so New announcement is hidden. Unknown settings leave it to the permission.
const startAbilities = (me: CurrentUser, settings: MessagingSettings | null) => {
  const announcements = settings?.announcementsEnabled !== false;
  return {
    chat: canPersonally(me.permissions, PERMISSIONS.messagingUse),
    group: canPersonally(me.permissions, PERMISSIONS.createGroups),
    manage: canPersonally(me.permissions, PERMISSIONS.manageGroups),
    announce: announcements && canPersonally(me.permissions, PERMISSIONS.postAnnouncements),
    announceAll: announcements && can(me.permissions, PERMISSIONS.postAnnouncements),
  };
};

async function requireUser() {
  const me = await getCurrentUser();
  if (!me) sessionEnded();
  return me;
}

export async function loadInbox(
  filters: InboxFilters = DEFAULT_FILTERS,
  /** The open chat: listed even if the list doesn't have it yet (a group just created). */
  open?: ApiConversation,
): Promise<Inbox> {
  const me = await requireUser();
  let conversations: ApiConversation[];
  let shown: ApiConversation[];
  // Without directory permission there's no catalog; the team/home/role lists say so.
  const catalog = getFilterCatalog().catch(() => null);
  const settings = getSettings().catch(() => null);
  try {
    // Every chat (for "Forward to"), plus the filtered ones when filters are on. The API filters;
    // the order is set here.
    const [all, matching] = await Promise.all([
      listConversations(),
      isFiltered(filters) ? listConversations(toApiQuery(filters)) : null,
    ]);
    conversations = open && !all.some((c) => c.id === open.id) ? [open, ...all] : all;
    shown = orderChats(matching ?? conversations, filters);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    const base = {
      me,
      ...EMPTY,
      targets: [],
      names: {},
      filters,
      catalog: await catalog,
      canStart: startAbilities(me, await settings),
    };
    return { ...base, error: errorMessage(error) };
  }
  const ids = [...conversations, ...shown].flatMap((c) => [
    ...c.participants,
    c.lastMessage?.senderId ?? "",
  ]);
  const names = { ...(await lookupNames(ids)), [me.id]: me.name };
  const targets = conversations
    .filter((c) => c.type !== "announcement")
    .map((c) => {
      const name = conversationTitle(c, names, me.id);
      return { id: c.id, name, avatar: avatarFor(c.id, name) };
    });
  const nothingMatches = isFiltered(filters) && shown.length === 0;
  // Opening a chat keeps the list filtered: each row's link carries the current filters.
  const search = filtersToSearch(filters);
  const sections = toInboxSections(shown, names, me.id);
  for (const list of Object.values(sections)) {
    for (const section of list) {
      for (const chat of section.chats) if (chat.href) chat.href += search;
    }
  }
  return {
    me,
    ...sections,
    targets,
    names,
    filters,
    catalog: await catalog,
    error: nothingMatches ? "No chats match your search or filters" : undefined,
    canStart: startAbilities(me, await settings),
  };
}

export interface ChatScreen extends Inbox {
  conversation: ApiConversation;
  title: string;
  page: MessagePage;
  settings: MessagingSettings | null;
  /** What this person may do in a chat (roles from /auth/me, plus the provider's settings). */
  can: { attach: boolean; call: boolean };
  /** Header line, intro, and a group's members (lib/messaging/chat-details). */
  details: ChatDetails;
}

/** Once per request (the page and its metadata both ask). */
export const loadChat = cache(async function loadChat(
  conversationId: string,
  filters: InboxFilters = DEFAULT_FILTERS,
): Promise<ChatScreen> {
  await requireUser();
  let conversation: ApiConversation;
  let page: MessagePage;
  try {
    [conversation, page] = await Promise.all([
      getConversation(conversationId),
      getMessages(conversationId),
    ]);
  } catch (error) {
    // Unknown, malformed or not yours (403): the "Chat not found" screen (not-found.tsx).
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) notFound();
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    throw error;
  }
  const inbox = await loadInbox(filters, conversation);
  // Senders, plus the people system events name ("Alison added John and Tunde").
  const senders = [
    ...new Set(page.items.flatMap((m) => [m.senderId ?? "", ...eventStaffIds(m)])),
  ].filter((id) => id && !inbox.names[id]);
  const [settings, looked] = await Promise.all([
    getSettings().catch(() => null),
    lookupNames(senders),
  ]);
  const names = { ...inbox.names, ...looked };
  const details = await loadChatDetails(conversation, inbox.me.id, names, inbox.canStart.manage);
  return {
    ...inbox,
    names,
    conversation,
    title: conversationTitle(conversation, names, inbox.me.id),
    page,
    settings,
    can: {
      attach:
        settings?.attachmentsEnabled !== false &&
        canPersonally(inbox.me.permissions, PERMISSIONS.sendAttachments),
      call: canPersonally(inbox.me.permissions, PERMISSIONS.startCalls),
    },
    details,
  };
});
