import type { ApiMessage } from "./types";

// System events as grey lines in a group chat (Figma 137:38265, "created the group" and "added A, B
// and C"). Admin changes and archiving have no Figma frame; they follow the same pattern.
// Calls and unknown events are hidden (null).

/** "A", "A and B", "A, B and C". */
const listNames = (items: string[]) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

const admins = (ids: string[] = []) => (ids.length === 1 ? "an admin" : "admins");

/** `nameOf` turns a staff id into a name ("Unknown" when it isn't known). */
export function eventText(
  message: ApiMessage,
  nameOf: (id: string | null | undefined) => string,
): string | null {
  const event = message.system;
  if (!event?.type) return null;
  const actor = nameOf(event.actorId ?? message.senderId);
  const people = listNames((event.staffIds ?? []).map((id) => nameOf(id)));
  switch (event.type) {
    case "group_created":
      return event.name
        ? `${actor} created the group “${event.name}”`
        : `${actor} created the group`;
    case "members_added":
    case "member_added":
      return people ? `${actor} added ${people}` : null;
    case "members_removed":
    case "member_removed":
      return people ? `${actor} removed ${people}` : null;
    case "member_left":
      return `${actor} left the group`;
    case "group_renamed":
    case "renamed":
      return event.name ? `${actor} renamed the group “${event.name}”` : null;
    case "owner_added":
      return people ? `${actor} made ${people} ${admins(event.staffIds)}` : null;
    case "owner_removed":
      return people ? `${actor} removed ${people} as ${admins(event.staffIds)}` : null;
    case "archived":
      return `${actor} archived the group`;
    default:
      return null;
  }
}

/** Staff named by a system event (actor and people), to look up alongside message senders. */
export const eventStaffIds = (message: ApiMessage): string[] =>
  message.system ? [message.system.actorId ?? "", ...(message.system.staffIds ?? [])] : [];
