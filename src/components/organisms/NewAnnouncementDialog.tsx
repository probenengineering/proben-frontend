"use client";

import { Button } from "@/components/atoms";
import {
  FilterChips,
  FormTextAreaField,
  FormTextField,
  GroupSettingsPanel,
} from "@/components/molecules";
import { useNewAnnouncement } from "@/hooks/useNewAnnouncement";
import type { GroupManagerSetup } from "@/lib/messaging/groups";

import { ActionDialog } from "./ActionDialog";
import { StepDialog } from "./StepDialog";

// "New announcement" (Figma 137:42958): 480px dialog. "Send to" (Medium 13 ink) over the chips,
// Title * and Message * (96px), "Require acknowledgement" with the mini toggle, then Cancel /
// "Post announcement" (45% until there's a title and a message). A large audience asks first in
// the small confirm dialog (no Figma frame).
export interface NewAnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Homes and manager roles for "Send to". */
  setup: GroupManagerSetup | null;
  /** Provider-wide senders: "All staff". */
  canSendToAll: boolean;
}

export function NewAnnouncementDialog({
  open,
  onOpenChange,
  setup,
  canSendToAll,
}: NewAnnouncementDialogProps) {
  const a = useNewAnnouncement(setup, canSendToAll, () => onOpenChange(false));
  return (
    <>
      <StepDialog
        open={open}
        onOpenChange={onOpenChange}
        busy={a.posting}
        wide
        title="New announcement"
        step="Members can read and react, but not reply"
        actions={
          <>
            <Button
              variant="plain"
              size="pill-dialog"
              disabled={a.posting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              variant="cta"
              size="pill-dialog"
              disabled={!a.ready || a.posting}
              aria-busy={a.posting}
              onClick={a.post}
            >
              Post announcement
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-1.5">
          <p className="type-ui-13-16 font-medium text-ink">Send to</p>
          <FilterChips
            label="Send to"
            options={a.options}
            value={a.audience}
            onChange={a.setAudience}
          />
        </div>
        <FormTextField
          tone="dialog"
          label="Title"
          required
          value={a.title}
          onChange={a.setTitle}
          placeholder="e.g. Fire drill this Friday, 10:00"
          maxLength={120}
          autoFocus
        />
        <FormTextAreaField
          tone="dialog"
          tall
          label="Message"
          required
          value={a.body}
          onChange={a.setBody}
          placeholder="What do staff need to know?"
        />
        <GroupSettingsPanel
          plain
          settings={[
            {
              id: "ack",
              label: "Require acknowledgement",
              hint: "Staff tap “Got it”; you’ll see who has read it.",
              checked: a.requiresAck,
              onCheckedChange: a.setRequiresAck,
            },
          ]}
        />
      </StepDialog>
      <ActionDialog
        open={a.confirm !== null}
        onOpenChange={(next) => !next && a.cancelConfirm()}
        busy={a.posting}
        title={`Send to ${a.confirm ?? 0} staff?`}
        description="This is a large audience. Everyone in it will be notified."
        actions={
          <>
            <Button
              variant="outline"
              size="pill-lg"
              className="flex-1"
              disabled={a.posting}
              onClick={a.cancelConfirm}
            >
              Cancel
            </Button>
            <Button
              variant="green"
              size="pill-lg"
              className="flex-1"
              disabled={a.posting}
              aria-busy={a.posting}
              onClick={a.confirmSend}
            >
              Send
            </Button>
          </>
        }
      />
    </>
  );
}
