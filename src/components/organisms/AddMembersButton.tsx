"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button, Icon } from "@/components/atoms";
import { useStaffSearch } from "@/hooks/useCreateGroup";
import { addGroupMembers, type StaffCandidate } from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

import { MemberPicker } from "./MemberPicker";
import { StepDialog } from "./StepDialog";

// "Add members" in a group's header (Figma 137:38259: outline pill, black-10 border, 18 × 11
// padding, Semi Bold 14/17 ink). Opens the Create a group members step for this group (no frame of
// its own): people already in it are left out; "Add (n)" adds them and refreshes the chat.
export interface AddMembersButtonProps {
  groupId: string;
  /** Current members, hidden from the list. */
  memberIds: string[];
}

export function AddMembersButton({ groupId, memberIds }: AddMembersButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<StaffCandidate[]>([]);
  const [saving, startSaving] = useTransition();
  const search = useStaffSearch(open);
  const inGroup = new Set(memberIds);
  const results = search.results?.filter((p) => !inGroup.has(p.id)) ?? null;
  const n = picked.length;

  const show = (next: boolean) => {
    if (next) setPicked([]);
    setOpen(next);
  };
  const toggle = (person: StaffCandidate) =>
    setPicked((current) =>
      current.some((p) => p.id === person.id)
        ? current.filter((p) => p.id !== person.id)
        : [...current, person],
    );
  const add = () =>
    startSaving(async () => {
      const result = await addGroupMembers(
        groupId,
        picked.map((p) => p.id),
      );
      if (!result.ok) return void showToast("error", result.error);
      setOpen(false);
      router.refresh();
      showToast("notice", `${n} ${n === 1 ? "member" : "members"} added`);
    });

  return (
    <>
      {/* Phones: a round + so the group name keeps its room (no Figma frame for narrow screens). */}
      <Button
        variant="plain"
        size="pill-dialog"
        aria-label="Add members"
        className="shrink-0 border border-black-10 max-sm:size-10 max-sm:p-0"
        onClick={() => show(true)}
      >
        <Icon name="plus-16" size={16} className="sm:hidden" />
        <span className="max-sm:hidden">Add members</span>
      </Button>
      <StepDialog
        open={open}
        onOpenChange={show}
        busy={saving}
        title="Add members"
        step={`${n} selected`}
        actions={
          <>
            <Button
              variant="plain"
              size="pill-dialog"
              disabled={saving}
              onClick={() => show(false)}
            >
              Cancel
            </Button>
            <Button
              variant="cta"
              size="pill-dialog"
              disabled={n === 0 || saving}
              aria-busy={saving}
              onClick={add}
            >
              {n > 0 ? `Add (${n})` : "Add"}
            </Button>
          </>
        }
      >
        <MemberPicker
          query={search.query}
          onQueryChange={search.setQuery}
          results={results}
          loading={search.loading}
          picked={picked}
          onToggle={toggle}
          disabled={saving}
        />
      </StepDialog>
    </>
  );
}
