import { loadRecentChats } from "@/lib/messaging/recent";

import { MessagesDock } from "./MessagesDock";

// The dashboard's Messages dock: the pill shows the avatars of the last three people you messaged
// (initials, as the API has no photos yet); opened, it lists your four latest chats. Loaded with
// the page, so nothing pops in; signed out or on a load failure, the pill shows without avatars
// and links to /messages.
export async function RecentChatsDock() {
  const { people, chats } = await loadRecentChats(3, 4);
  return (
    <MessagesDock
      avatars={people.map((person) => ({ ...person.avatar, alt: person.name }))}
      chats={chats}
    />
  );
}
