"use client";

import { Button } from "@/components/atoms";
import { GroupSettingsPanel, PhotoUpload } from "@/components/molecules";
import { useCreateGroup } from "@/hooks/useCreateGroup";
import type { GroupManagerSetup } from "@/lib/messaging/groups";
import { cn } from "@/lib/utils";

import { CreateGroupDetailsStep } from "./CreateGroupDetailsStep";
import { MemberPicker } from "./MemberPicker";
import { StepDialog } from "./StepDialog";

// "Create a group" (Figma 137:36598 details, 137:36936 empty name, 137:37275 members, 137:37613 no
// matches): step 1 name + description → "Next: add members" (45% while the name is empty); step 2
// picks members → "Create group (n)", which opens the new group. Cancel / Back on the left.
// Managers (137:38591 → 137:39635): "Group details and settings", the settings panel ("Only admins
// can post", and "Link to a group home" when they have a home), staff filter chips, and the Staff
// management hint when nobody matches. Everyone gets "Add group photo" (137:38909). A linked home
// doesn't add its staff (backend M3); the hint is the backend's suggested wording.
export interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** messaging.groups.manage: the manager extras (null for everyone else). */
  manager?: GroupManagerSetup | null;
}

export function CreateGroupDialog({ open, onOpenChange, manager = null }: CreateGroupDialogProps) {
  const g = useCreateGroup(open, () => onOpenChange(false), manager);
  const results = g.search.results;
  const noMatches = !!g.search.query.trim() && results?.length === 0 && !g.search.loading;
  const home = manager?.primaryHome;
  const details = g.step === "details";
  const count = g.picked.length;

  // One dialog for both steps (no close/reopen flash); the body slides in from the side it's
  // going towards.
  return (
    <StepDialog
      open={open}
      onOpenChange={onOpenChange}
      busy={g.creating}
      title={details ? "Create a group" : "Add members"}
      step={
        details
          ? manager
            ? "Step 1 of 2 · Group details and settings"
            : "Step 1 of 2 · Group details"
          : `Step 2 of 2 · ${noMatches ? "No matches" : `${count} selected`}`
      }
      actions={
        details ? (
          <>
            <Button variant="plain" size="pill-dialog" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="cta" size="pill-dialog" disabled={g.nameMissing} onClick={g.next}>
              Next: add members
            </Button>
          </>
        ) : (
          <>
            <Button variant="plain" size="pill-dialog" disabled={g.creating} onClick={g.back}>
              Back
            </Button>
            <Button
              variant="cta"
              size="pill-dialog"
              disabled={count === 0 || g.creating}
              aria-busy={g.creating}
              onClick={g.create}
            >
              {count > 0 ? `Create group (${count})` : "Create group"}
            </Button>
          </>
        )
      }
    >
      <div
        key={g.step}
        className={cn(
          "flex min-h-0 flex-col gap-5 duration-200 motion-safe:animate-in motion-safe:fade-in",
          details ? "motion-safe:slide-in-from-left-2" : "motion-safe:slide-in-from-right-2",
        )}
      >
        {details ? (
          <CreateGroupDetailsStep
            photo={
              <PhotoUpload
                variant="group"
                status={g.photo.status}
                onChange={(file) => void g.photo.pick(file)}
              />
            }
            name={g.name}
            onNameChange={g.setName}
            onNameBlur={g.touchName}
            nameError={g.nameError}
            description={g.description}
            onDescriptionChange={g.setDescription}
            settings={
              manager ? (
                <GroupSettingsPanel
                  settings={[
                    {
                      id: "admins",
                      label: "Only admins can post",
                      hint: "Members can read and react but not reply.",
                      checked: g.adminsOnly,
                      onCheckedChange: g.setAdminsOnly,
                    },
                    ...(home
                      ? [
                          {
                            id: "home",
                            label: "Link to a group home",
                            hint: `Link this group to ${home.name}. People who leave that home can be removed from the group.`,
                            checked: g.linkHome,
                            onCheckedChange: g.setLinkHome,
                          },
                        ]
                      : []),
                  ]}
                />
              ) : undefined
            }
          />
        ) : (
          <MemberPicker
            query={g.search.query}
            onQueryChange={g.search.setQuery}
            results={results}
            loading={g.search.loading}
            picked={g.picked}
            onToggle={g.toggle}
            disabled={g.creating}
            filters={g.chips}
            emptyHint={
              manager ? "Check the spelling or invite them from Staff management." : undefined
            }
          />
        )}
      </div>
    </StepDialog>
  );
}
