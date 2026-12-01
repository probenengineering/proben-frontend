"use client";

import { useEffect, useState } from "react";

import { InboxNewMenu, type InboxNewMenuItem } from "@/components/molecules";
import { type GroupManagerSetup, loadGroupManagerSetup } from "@/lib/messaging/groups";

import { CreateGroupDialog } from "./CreateGroupDialog";
import { NewAnnouncementDialog } from "./NewAnnouncementDialog";
import { NewChatDialog } from "./NewChatDialog";

// The inbox + (Figma 137:40310, manager 137:41944): "New chat", "Create new group" and "New
// announcement", each opening its dialog. Rows the signed-in person can't use are left out; with
// none, there's no +. Homes and manager roles (manager Create a group, announcement audiences)
// load in the background once, so they're ready when a dialog opens.
export interface InboxNewActionsProps {
  canChat: boolean;
  canCreateGroup: boolean;
  /** messaging.groups.manage: group settings and staff filters in Create a group. */
  canManageGroups?: boolean;
  /** messaging.announcements.send: New announcement. */
  canAnnounce?: boolean;
  /** Provider-wide announcement permission: "All staff". */
  canAnnounceToAll?: boolean;
}

type Action = "chat" | "group" | "announce";

const EMPTY: GroupManagerSetup = { homes: [], primaryHome: null, managerRoleIds: [] };

export function InboxNewActions({
  canChat,
  canCreateGroup,
  canManageGroups,
  canAnnounce,
  canAnnounceToAll = false,
}: InboxNewActionsProps) {
  const [open, setOpen] = useState<Action | null>(null);
  // A new key per opening, so each dialog starts empty.
  const [session, setSession] = useState(0);
  const [setup, setSetup] = useState<GroupManagerSetup | null>(null);
  const needsSetup = (canCreateGroup && !!canManageGroups) || !!canAnnounce;

  useEffect(() => {
    if (!needsSetup) return;
    let live = true;
    loadGroupManagerSetup()
      .then((result) => live && setSetup(result))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [needsSetup]);

  const show = (action: Action) => {
    setSession((n) => n + 1);
    setOpen(action);
  };
  const items: InboxNewMenuItem<Action>[] = [
    ...(canChat
      ? [{ id: "chat" as const, icon: "message-add-14" as const, label: "New chat" }]
      : []),
    ...(canCreateGroup
      ? [{ id: "group" as const, icon: "profile-2user-14" as const, label: "Create new group" }]
      : []),
    ...(canAnnounce
      ? [{ id: "announce" as const, icon: "volume-high-14" as const, label: "New announcement" }]
      : []),
  ];
  if (items.length === 0) return null;

  const close = (next: boolean) => !next && setOpen(null);
  return (
    <>
      <InboxNewMenu items={items} onSelect={show} />
      {canChat && (
        <NewChatDialog key={`chat-${session}`} open={open === "chat"} onOpenChange={close} />
      )}
      {canCreateGroup && (
        <CreateGroupDialog
          key={`group-${session}`}
          open={open === "group"}
          onOpenChange={close}
          manager={canManageGroups ? (setup ?? EMPTY) : null}
        />
      )}
      {canAnnounce && (
        <NewAnnouncementDialog
          key={`announce-${session}`}
          open={open === "announce"}
          onOpenChange={close}
          setup={setup}
          canSendToAll={canAnnounceToAll}
        />
      )}
    </>
  );
}
