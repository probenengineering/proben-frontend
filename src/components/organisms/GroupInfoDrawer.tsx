"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Avatar, Button } from "@/components/atoms";
import { GroupSettingsSummary } from "@/components/molecules";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui";
import type { ChatMember } from "@/lib/messaging/chat-details";
import { leaveGroup } from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

import { ActionDialog } from "./ActionDialog";
import { GroupMemberList } from "./GroupMemberList";

// Group info (Figma "Group info drawer" 137:40951): 400px from the right over a black 30% scrim,
// white, 24px padding, 20px gaps. "Group info" (Semi Bold 16 ink) + ✕ (16 black-60); a 72px
// group-avatar circle, name (Semi Bold 16 ink) and description (12 black-60), centred 6px apart;
// "Members · n" (Medium 13 black-60) over member rows, you first as "Name (You)", owners marked
// "Admin" (Medium 12 green-cta); then "Leave group" (outline pill, full width). Leaving asks first
// (no Figma frame: the small confirm dialog), then goes back to the inbox. Open while the address
// is …/profile; closing goes back to the chat.
export interface GroupInfoDrawerProps {
  groupId: string;
  name: string;
  /** The group photo (Create a group's "Add group photo"); a plain circle without one. */
  photoSrc?: string;
  description?: string;
  members: ChatMember[];
  closeHref: string;
  /** Owners and home group managers: "Remove" on members (137:41945). */
  canRemove?: boolean;
  /** Managers' summary (137:42280): only admins can post, and the linked home. */
  settings?: { adminsOnly: boolean; homeName?: string };
}

export function GroupInfoDrawer({
  groupId,
  name,
  photoSrc,
  description,
  members,
  closeHref,
  canRemove = false,
  settings,
}: GroupInfoDrawerProps) {
  const router = useRouter();
  // Shown when the group has a manager setting: a linked home, or admins-only posting.
  const settingsLines =
    settings && (settings.homeName || settings.adminsOnly)
      ? [
          `Only admins can post · ${settings.adminsOnly ? "On" : "Off"}`,
          ...(settings.homeName ? [`Linked to ${settings.homeName} · On`] : []),
        ]
      : undefined;
  const [confirming, setConfirming] = useState(false);
  const [leaving, startLeaving] = useTransition();
  const close = () => router.push(closeHref);

  const leave = () =>
    startLeaving(async () => {
      const result = await leaveGroup(groupId);
      if (!result.ok) return void showToast("error", result.error);
      setConfirming(false);
      router.push("/messages");
      showToast("notice", `You left “${name}”`);
    });

  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName="bg-black/30 supports-backdrop-filter:backdrop-blur-none"
        className="w-full gap-5 overflow-y-auto border-0 bg-white p-6 shadow-none data-[side=right]:w-full sm:w-100 data-[side=right]:sm:max-w-100"
      >
        <div className="flex items-center gap-2">
          <SheetTitle className="flex-1 type-ui-16-19 font-semibold text-ink">
            Group info
          </SheetTitle>
          <button
            type="button"
            onClick={close}
            aria-label="Close group info"
            className="rounded-[4px] type-ui-16-19 text-black-60 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-green-cta/40"
          >
            ✕
          </button>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          {photoSrc ? (
            <Avatar src={photoSrc} ring={false} className="size-18" />
          ) : (
            <span aria-hidden className="size-18 rounded-full bg-group-avatar" />
          )}
          <p className="type-ui-16-19 font-semibold text-ink">{name}</p>
          <SheetDescription className="type-ui-12-15 text-black-60">
            {description ?? ""}
          </SheetDescription>
        </div>
        {settingsLines && <GroupSettingsSummary lines={settingsLines} />}
        <GroupMemberList groupId={groupId} members={members} canRemove={canRemove} />
        <Button
          variant="plain"
          size="pill-dialog"
          className="w-full border border-black-10"
          onClick={() => setConfirming(true)}
        >
          Leave group
        </Button>
      </SheetContent>
      <ActionDialog
        open={confirming}
        onOpenChange={setConfirming}
        busy={leaving}
        title="Leave this group?"
        description={`You’ll stop getting messages from “${name}”. An admin can add you back.`}
        actions={
          <>
            <Button
              variant="outline"
              size="pill-lg"
              className="flex-1"
              disabled={leaving}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="pill-lg"
              className="flex-1"
              disabled={leaving}
              aria-busy={leaving}
              onClick={leave}
            >
              Leave group
            </Button>
          </>
        }
      />
    </Sheet>
  );
}
