"use client";

import type { ReactNode } from "react";

import { FormTextAreaField, FormTextField } from "@/components/molecules";

// Create a group, step 1 (Figma 137:36912; empty name 137:37250; managers 137:38905): the "Add
// group photo" row, Group name * and Description (dialog-tone fields), 20px apart, then the admin
// note (green-wash, 12px radius and padding, 12/15 ink) or the managers' settings panel.
export interface CreateGroupDetailsStepProps {
  /** The "Add group photo" row (PhotoUpload, group look). */
  photo?: ReactNode;
  name: string;
  onNameChange: (value: string) => void;
  /** Called when the name field loses focus (shows the empty-name error). */
  onNameBlur: () => void;
  nameError?: string;
  description: string;
  onDescriptionChange: (value: string) => void;
  /** Managers (137:38922): the group settings panel, shown instead of the admin note. */
  settings?: ReactNode;
}

export function CreateGroupDetailsStep({
  photo,
  name,
  onNameChange,
  onNameBlur,
  nameError,
  description,
  onDescriptionChange,
  settings,
}: CreateGroupDetailsStepProps) {
  return (
    <>
      {photo}
      <FormTextField
        tone="dialog"
        label="Group name"
        required
        value={name}
        onChange={onNameChange}
        onBlur={onNameBlur}
        placeholder="e.g. Night shift — Maryland"
        maxLength={80}
        error={nameError}
        autoFocus
      />
      <FormTextAreaField
        tone="dialog"
        label="Description"
        value={description}
        onChange={onDescriptionChange}
        placeholder="What is this group for? (optional)"
      />
      {settings ?? (
        <p className="rounded-[12px] bg-green-wash p-3 type-ui-12-15 text-ink">
          You’ll be the group admin and can add or remove members later.
        </p>
      )}
    </>
  );
}
