"use client";

import { useState } from "react";

import { Button } from "@/components/atoms";
import { useStaffSearch } from "@/hooks/useStaffSearch";
import { useStartChat } from "@/hooks/useStartChat";
import type { StaffCandidate } from "@/lib/messaging/groups";

import { MemberPicker } from "./MemberPicker";
import { StepDialog } from "./StepDialog";

// "New chat" (Figma 137:40972): search, tick one person (ticking another moves the tick), then
// "Start chat" (45% until someone is ticked) opens your one-to-one chat with them. The dialog
// stays, busy, until the chat exists, then closes as the app goes to it; a failure shows a toast.
export interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewChatDialog({ open, onOpenChange }: NewChatDialogProps) {
  const search = useStaffSearch(open);
  const { startChat, startingWith } = useStartChat();
  const [picked, setPicked] = useState<StaffCandidate | null>(null);
  const busy = !!startingWith;
  const noMatches = !!search.query.trim() && search.results?.length === 0 && !search.loading;

  return (
    <StepDialog
      open={open}
      onOpenChange={onOpenChange}
      busy={busy}
      title="New chat"
      step={noMatches ? "No matches" : "Choose who you want to message"}
      actions={
        <>
          <Button
            variant="plain"
            size="pill-dialog"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="cta"
            size="pill-dialog"
            disabled={!picked || busy}
            aria-busy={busy}
            onClick={() => picked && startChat(picked.id, () => onOpenChange(false))}
          >
            Start chat
          </Button>
        </>
      }
    >
      <MemberPicker
        single
        query={search.query}
        onQueryChange={search.setQuery}
        results={search.results}
        loading={search.loading}
        picked={picked ? [picked] : []}
        onToggle={(person) => setPicked((current) => (current?.id === person.id ? null : person))}
        disabled={busy}
      />
    </StepDialog>
  );
}
