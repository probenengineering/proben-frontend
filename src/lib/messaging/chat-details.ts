import "server-only";

import { authedRequest } from "@/lib/auth/session";

import { messaging } from "./api";
import type { ApiConversation, NameMap } from "./types";

// What an open chat shows beyond its messages (Figma 137:37942 group, 137:41304 direct, 137:40624
// group info): the header line under the name, the intro when there are no messages yet, and a
// group's members (GET /conversations/{id}/members, with role and home from the directory).

export interface ChatMember {
  id: string;
  name: string;
  /** "Caregiver · Maryland Home"; "Group admin" for you when you own the group. */
  detail: string;
  owner: boolean;
  me: boolean;
}

export interface ChatDetails {
  /** Group: "4 members · You, John, Ozenua, Lanre". Direct: "Nurse · Maryland Home". */
  subtitle?: string;
  /** Shown while nobody has written anything. */
  intro: { title: string; text: string };
  /** Groups only (active members, you first). */
  members: ChatMember[];
  description?: string;
  /** You own the group: Add members. */
  canAddMembers: boolean;
  /** You own the group or manage home groups (messaging.groups.manage): Remove. */
  canRemoveMembers: boolean;
  /** Groups: "Only admins can post · Off", "Linked to Maryland Home · On" (Figma 137:41945). */
  settings?: { adminsOnly: boolean; homeName?: string };
}

interface Directory {
  displayName?: string;
  firstName?: string;
  jobTitle?: string | null;
  homes?: { name?: string; isPrimary?: boolean }[];
}

const MAX_LOOKUPS = 50;

function detailOf(person: Directory | null) {
  if (!person) return "";
  const home = (person.homes?.find((h) => h.isPrimary) ?? person.homes?.[0])?.name;
  return [person.jobTitle, home].filter(Boolean).join(" · ");
}

const directory = (id: string) =>
  authedRequest<Directory>(`/api/identity/directory/staff/${encodeURIComponent(id)}`).catch(
    () => null,
  );

const firstName = (name: string) => name.split(" ")[0] ?? name;
const members = (n: number) => `${n} ${n === 1 ? "member" : "members"}`;

/** A linked home's name (identity directory filters). */
async function homeName(homeId: string) {
  const filters = await authedRequest<{ homes?: { id?: string; name?: string }[] }>(
    "/api/identity/directory/filters",
  ).catch(() => null);
  return filters?.homes?.find((h) => h.id === homeId)?.name;
}

export async function loadChatDetails(
  conversation: ApiConversation,
  meId: string,
  names: NameMap,
  /** messaging.groups.manage (in any home). */
  canManageGroups = false,
): Promise<ChatDetails> {
  if (conversation.type === "announcement") {
    const n = conversation.memberCount;
    return {
      subtitle: `${n} staff · Announcement channel`,
      intro: {
        title: "No announcements yet",
        text: "Announcements sent here show up for everyone.",
      },
      members: [],
      canAddMembers: false,
      canRemoveMembers: false,
    };
  }
  if (conversation.type === "direct") {
    const otherId = conversation.participants.find((id) => id !== meId);
    const person = otherId ? await directory(otherId) : null;
    const name = person?.displayName || (otherId && names[otherId]) || "them";
    return {
      subtitle: detailOf(person) || undefined,
      intro: {
        title: `Start your conversation with ${person?.firstName || firstName(name)}`,
        text: "Messages are private between you two.",
      },
      members: [],
      canAddMembers: false,
      canRemoveMembers: false,
    };
  }

  type Member = { staffId: string; role?: string; active?: boolean };
  const list: Member[] = await messaging<Member[]>(
    `/conversations/${encodeURIComponent(conversation.id)}/members`,
  ).catch(() => conversation.participants.map((staffId) => ({ staffId })));
  const active = list.filter((m) => m.active !== false).slice(0, MAX_LOOKUPS);
  const people = await Promise.all(
    active.map((m) => (m.staffId === meId ? null : directory(m.staffId))),
  );
  const rows = active
    .map((m, i): ChatMember => {
      const me = m.staffId === meId;
      const owner = m.role === "owner";
      const name = people[i]?.displayName || names[m.staffId] || "Former member";
      return {
        id: m.staffId,
        name,
        detail: me ? (owner ? "Group admin" : "Member") : detailOf(people[i] ?? null),
        owner,
        me,
      };
    })
    .sort((a, b) => Number(b.me) - Number(a.me));
  const count = rows.length || conversation.memberCount;
  const who = rows.map((m) => (m.me ? "You" : firstName(m.name)));
  return {
    subtitle: `${members(count)}${who.length ? ` · ${who.join(", ")}` : ""}`,
    intro: {
      title: "Say hello to your new group 👋",
      text: `Messages here are visible to all ${members(count)}.`,
    },
    members: rows,
    description: conversation.description?.trim() || undefined,
    canAddMembers: conversation.role === "owner",
    canRemoveMembers: conversation.role === "owner" || canManageGroups,
    settings: {
      adminsOnly: conversation.repliesEnabled === false,
      homeName: conversation.homeId ? await homeName(conversation.homeId) : undefined,
    },
  };
}
