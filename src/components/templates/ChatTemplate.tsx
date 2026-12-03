import type { ReactNode } from "react";

import {
  AddMembersButton,
  ChatList,
  Conversation,
  GroupInfoDrawer,
  InboxHeader,
  MessageThread,
} from "@/components/organisms";
import { ChatProvider } from "@/lib/chat-store";
import type { ChatScreen } from "@/lib/messaging/inbox";
import { avatarFor, groupPhoto } from "@/lib/messaging/mappers";

import { InboxTemplate } from "./InboxTemplate";

// Inbox with one chat open (Figma "Chat" frames, 137:37942 group, 137:41304 direct): chat list,
// the conversation, and an optional panel beside it (a direct chat's profile). For a group,
// …/profile opens the group info drawer over the chat instead (`groupInfo`). Group owners get
// "Add members" in the header. Goes inside <AppShell> (the /messages layout).
export interface ChatTemplateProps {
  screen: ChatScreen;
  aside?: ReactNode;
  /** Group chats: show the group info drawer (the …/profile address). */
  groupInfo?: boolean;
}

export function ChatTemplate({ screen, aside, groupInfo }: ChatTemplateProps) {
  const { conversation, me, title, details } = screen;
  const href = `/messages/${conversation.id}`;
  const group = conversation.type === "group";
  const other = conversation.participants.find((id) => id !== me.id);
  const photo = group ? groupPhoto(conversation) : undefined;
  // Replies off (M2): only owners post; members read and react (a post would get REPLIES_DISABLED).
  const readOnly = conversation.repliesEnabled === false && conversation.role !== "owner";
  const readOnlyNote = !readOnly
    ? undefined
    : group
      ? "Only group admins can post in this group"
      : "Replies are turned off for this announcement";
  // Figma 137:40300: "Settings: everyone can post · Linked to Maryland Home" (managers' settings).
  const s = details.settings;
  const settingsLine =
    s && (s.homeName || s.adminsOnly)
      ? [
          `Settings: ${s.adminsOnly ? "only admins can post" : "everyone can post"}`,
          s.homeName && `Linked to ${s.homeName}`,
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;
  return (
    <ChatProvider
      conversationId={conversation.id}
      meId={me.id}
      initialPage={screen.page}
      names={screen.names}
      targets={screen.targets}
      maxLength={screen.settings?.maxMessageLength}
    >
      <InboxTemplate
        header={<InboxHeader filters={screen.filters} catalog={screen.catalog} />}
        list={
          <ChatList
            sections={screen.sections}
            groupSections={screen.groupSections}
            announcementSections={screen.announcementSections}
            defaultTab={group ? "groups" : "chats"}
            error={screen.error}
            canStart={screen.canStart}
          />
        }
        detail={
          <Conversation
            name={title}
            avatarSrc={photo}
            avatar={avatarFor(conversation.type === "direct" ? other : conversation.id, title)}
            group={group}
            subtitle={details.subtitle}
            action={
              details.canAddMembers && (
                <AddMembersButton
                  groupId={conversation.id}
                  memberIds={details.members.map((m) => m.id)}
                />
              )
            }
            profileHref={`${href}/profile`}
            canAttach={screen.can.attach}
            placeholder={group ? `Message ${title}` : undefined}
            readOnlyNote={readOnlyNote}
          >
            <MessageThread intro={details.intro} settingsLine={settingsLine} />
          </Conversation>
        }
        aside={aside}
      />
      {group && groupInfo && (
        <GroupInfoDrawer
          groupId={conversation.id}
          name={title}
          photoSrc={photo}
          description={details.description}
          members={details.members}
          closeHref={href}
          canRemove={details.canRemoveMembers}
          settings={details.settings}
        />
      )}
    </ChatProvider>
  );
}
