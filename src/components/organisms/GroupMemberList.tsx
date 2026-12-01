"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/atoms";
import { MemberPickRow } from "@/components/molecules";
import type { ChatMember } from "@/lib/messaging/chat-details";
import { removeGroupMember } from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

import { ActionDialog } from "./ActionDialog";

// Members in Group info (Figma 137:42283): "Members · n" (Medium 13/16 black-60) over the rows,
// 4px apart, you first as "Name (You)". Owners show "Admin" (Medium 12/15 green-cta); with
// `canRemove` everyone else shows "Remove" (Medium 12/15 field-error), which asks first (no
// Figma frame: the small confirm dialog) and then refreshes the chat.
export interface GroupMemberListProps {
  groupId: string;
  members: ChatMember[];
  canRemove: boolean;
}

export function GroupMemberList({ groupId, members, canRemove }: GroupMemberListProps) {
  const router = useRouter();
  const [removing, setRemoving] = useState<ChatMember | null>(null);
  const [saving, startSaving] = useTransition();
  const first = removing?.name.split(" ")[0] ?? "";

  const remove = () =>
    startSaving(async () => {
      if (!removing) return;
      const result = await removeGroupMember(groupId, removing.id);
      if (!result.ok) return void showToast("error", result.error);
      showToast("notice", `${removing.name} removed`);
      setRemoving(null);
      router.refresh();
    });

  const trailing = (m: ChatMember) => {
    if (m.owner) {
      return <span className="shrink-0 type-ui-12-15 font-medium text-green-cta">Admin</span>;
    }
    if (!canRemove || m.me) return null;
    return (
      <button
        type="button"
        onClick={() => setRemoving(m)}
        className="shrink-0 type-ui-12-15 font-medium text-field-error hover:underline"
      >
        Remove
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-1">
      <p className="type-ui-13-16 font-medium text-black-60">Members · {members.length}</p>
      {members.map((m) => (
        <MemberPickRow
          key={m.id}
          name={m.me ? `${m.name} (You)` : m.name}
          detail={m.detail}
          trailing={trailing(m)}
        />
      ))}
      <ActionDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        busy={saving}
        title={`Remove ${first} from the group?`}
        description={`${removing?.name ?? ""} will stop getting this group’s messages. You can add them back later.`}
        actions={
          <>
            <Button
              variant="outline"
              size="pill-lg"
              className="flex-1"
              disabled={saving}
              onClick={() => setRemoving(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="pill-lg"
              className="flex-1"
              disabled={saving}
              aria-busy={saving}
              onClick={remove}
            >
              Remove
            </Button>
          </>
        }
      />
    </div>
  );
}
