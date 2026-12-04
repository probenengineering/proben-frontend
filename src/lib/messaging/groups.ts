"use server";

import { errorMessage } from "@/lib/auth/api";
import { canPersonally, PERMISSIONS } from "@/lib/auth/permissions";
import { authedRequest } from "@/lib/auth/session";
import { getCurrentUser } from "@/lib/auth/user";

import { messaging } from "./api";
import type { ActionResult } from "./types";

// Server actions behind "Create a group" (Figma 137:36912 → 137:37589) and "New chat": staff
// search (identity GET /directory, which also matches by home) and POST /groups. The backend
// checks reachability, group size and home scope; these only pass the request on.

/** Someone who can be picked: "Caregiver · Maryland Home" under the name. */
export interface StaffCandidate {
  id: string;
  name: string;
  firstName: string;
  detail: string;
}

interface DirectoryItem {
  id: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string | null;
  activated?: boolean;
  homes?: { name: string; isPrimary?: boolean }[];
  roles?: { name: string; homeId?: string | null }[];
}

const SEARCH_LIMIT = 20;

const nameOf = (item: DirectoryItem) =>
  item.displayName || [item.firstName, item.lastName].filter(Boolean).join(" ") || "Staff";

const has = (value: string | null | undefined, q: string) =>
  !!value && value.toLowerCase().includes(q);

/**
 * The directory's `q` also matches fields the picker doesn't show (Elm → people at other homes),
 * so results are kept to a name, role or home containing the search, ignoring case.
 */
const matches = (item: DirectoryItem, q: string) =>
  [nameOf(item), item.firstName, item.lastName, item.jobTitle].some((v) => has(v, q)) ||
  !!item.roles?.some((r) => has(r.name, q)) ||
  !!item.homes?.some((h) => has(h.name, q));

function toCandidate(item: DirectoryItem, q = ""): StaffCandidate {
  const name = nameOf(item);
  // The home that matched the search, else their primary home.
  const home = (
    (q ? item.homes?.find((h) => has(h.name, q)) : undefined) ??
    item.homes?.find((h) => h.isPrimary) ??
    item.homes?.[0]
  )?.name;
  // Same label as Staff (All staff, Assign task, the header): a provider-wide role first, then
  // any role, then the job title (QA PBA-62).
  const role =
    (item.roles?.find((r) => !r.homeId) ?? item.roles?.[0])?.name || item.jobTitle || undefined;
  return {
    id: item.id,
    name,
    firstName: item.firstName || name.split(" ")[0],
    detail: [role, home].filter(Boolean).join(" · "),
  };
}

/** The manager filter chips (Figma 137:39609): one home, or any of several roles ("Managers"). */
export interface StaffFilter {
  homeId?: string;
  roleIds?: string[];
}

/**
 * Active staff you can see, matching `query` by name or home (all of them when it's empty),
 * optionally in one home or with one of several roles (one directory request per role, merged).
 */
export async function searchStaff(
  query: string,
  filter: StaffFilter = {},
): Promise<ActionResult<StaffCandidate[]>> {
  try {
    const q = String(query ?? "").trim();
    const lower = q.toLowerCase();
    const page = (roleId?: string) => {
      const params = new URLSearchParams({ limit: String(SEARCH_LIMIT) });
      if (q) params.set("q", q);
      if (filter.homeId) params.set("homeId", String(filter.homeId));
      if (roleId) params.set("roleId", String(roleId));
      return authedRequest<{ items: DirectoryItem[] }>(`/api/identity/directory?${params}`);
    };
    const roles = filter.roleIds?.length ? filter.roleIds : [undefined];
    const [pages, me] = await Promise.all([Promise.all(roles.map(page)), getCurrentUser()]);
    const seen = new Set<string>();
    const items = pages
      .flatMap((p) => p.items)
      .filter((i) => i.activated !== false && i.id !== me?.id && !seen.has(i.id) && seen.add(i.id))
      .filter((i) => !lower || matches(i, lower))
      .sort((a, b) => (a.displayName ?? "").localeCompare(b.displayName ?? ""));
    return { ok: true, data: items.slice(0, SEARCH_LIMIT).map((i) => toCandidate(i, lower)) };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/**
 * Homes and manager roles for the staff filter chips: Create a group for managers
 * (messaging.groups.manage) and New announcement (messaging.announcements.send). Null otherwise.
 */
export interface GroupManagerSetup {
  /** Your homes, for the filter chips. */
  homes: { id: string; name: string }[];
  /** "Link to a group home": your primary home. */
  primaryHome: { id: string; name: string } | null;
  /** Roles whose name contains "manager" (the Managers chip). */
  managerRoleIds: string[];
}

export async function loadGroupManagerSetup(): Promise<GroupManagerSetup | null> {
  const me = await getCurrentUser();
  // Also the "Send to" chips in New announcement (homes, Managers).
  const allowed =
    canPersonally(me?.permissions, PERMISSIONS.manageGroups) ||
    canPersonally(me?.permissions, PERMISSIONS.postAnnouncements);
  if (!me || !allowed) return null;
  type Home = { id?: string; name?: string; isPrimary?: boolean };
  const [filters, mine] = await Promise.all([
    authedRequest<{ homes?: Home[]; roles?: { id?: string; name?: string }[] }>(
      "/api/identity/directory/filters",
    ).catch(() => ({ homes: [], roles: [] })),
    authedRequest<{ homes?: Home[] }>(
      `/api/identity/directory/staff/${encodeURIComponent(me.id)}`,
    ).catch(() => ({ homes: [] as Home[] })),
  ]);
  const named = (h: Home): h is { id: string; name: string; isPrimary?: boolean } =>
    !!h.id && !!h.name;
  const myHomes = (mine.homes ?? []).filter(named);
  const homes = (myHomes.length ? myHomes : (filters.homes ?? []).filter(named)).map(
    ({ id, name }) => ({ id, name }),
  );
  const primary = myHomes.find((h) => h.isPrimary) ?? myHomes[0];
  return {
    homes,
    primaryHome: primary ? { id: primary.id, name: primary.name } : null,
    managerRoleIds: (filters.roles ?? [])
      .filter((r) => r.id && /manager/i.test(r.name ?? ""))
      .map((r) => r.id as string),
  };
}

export interface CreateGroupInput {
  name: string;
  description?: string;
  memberIds: string[];
  /** "Link to a group home" (managers). */
  homeId?: string;
  /** "Only admins can post" (managers): false means only owners can post. */
  repliesEnabled?: boolean;
  /** "Add group photo": a clean group_avatar upload. */
  avatarFileId?: string;
}

/** POST /groups: you become the owner. Resolves to the new group's conversation id. */
export async function createGroup(input: CreateGroupInput): Promise<ActionResult<{ id: string }>> {
  try {
    const description = String(input.description ?? "").trim();
    const group = await messaging<{ id: string }>("/groups", {
      body: {
        name: String(input.name).trim(),
        description: description || undefined,
        memberIds: input.memberIds.map(String),
        homeId: input.homeId ? String(input.homeId) : undefined,
        repliesEnabled:
          typeof input.repliesEnabled === "boolean" ? input.repliesEnabled : undefined,
        avatarFileId: input.avatarFileId ? String(input.avatarFileId) : undefined,
      },
    });
    return { ok: true, data: { id: group.id } };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/** POST /groups/{id}/members (group owners). */
export async function addGroupMembers(
  groupId: string,
  staffIds: string[],
): Promise<ActionResult<undefined>> {
  try {
    await messaging(`/groups/${encodeURIComponent(String(groupId))}/members`, {
      body: { staffIds: staffIds.map(String) },
    });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/** POST /groups/{id}/leave (ownership passes on per the provider's policy). */
export async function leaveGroup(groupId: string): Promise<ActionResult<undefined>> {
  try {
    await messaging(`/groups/${encodeURIComponent(String(groupId))}/leave`, { body: {} });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/** DELETE /groups/{id}/members/{staffId} (group owners and home group managers). */
export async function removeGroupMember(
  groupId: string,
  staffId: string,
): Promise<ActionResult<undefined>> {
  try {
    await messaging(
      `/groups/${encodeURIComponent(String(groupId))}/members/${encodeURIComponent(String(staffId))}`,
      { method: "DELETE" },
    );
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
