"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/atoms";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

// Photo picker, two looks:
// - "staff" (Figma "Photo upload" 103:18675): a 52px slate-50 circle with a dashed grey-300 border
//   and a 20px upload icon, then "Upload photo" (Inter Semi Bold 13/18 green-ink) over "JPG or PNG,
//   up to 5 MB." (12/17 slate-500), 12px apart.
// - "group" (Create a group, 137:38909): the 56px placeholder circle from Figma, then "Add group
//   photo" (Inter Medium 14 green-cta) over "Optional · JPG or PNG, up to 5 MB" (12 black-60),
//   2px apart, 14px from the circle.
// A picked photo fills the circle (no Figma frame for that); larger files or other types are
// refused with a toast. `status` replaces the hint while the photo uploads and is checked, or says
// why it can't be used (13/18 danger-600, as field errors); no Figma frame for those.
export type PhotoUploadStatus = "idle" | "uploading" | "scanning" | "ready" | "blocked" | "failed";

export interface PhotoUploadProps {
  onChange?: (file: File | null) => void;
  status?: PhotoUploadStatus;
  variant?: "staff" | "group";
}

const MAX_BYTES = 5 * 1024 * 1024;

const HINTS: Record<PhotoUploadStatus, string> = {
  idle: "JPG or PNG, up to 5 MB.",
  ready: "JPG or PNG, up to 5 MB.",
  uploading: "Uploading…",
  scanning: "Checking the photo…",
  blocked: "This photo can’t be used. Choose another.",
  failed: "The photo didn’t upload. Choose it again.",
};

const LOOKS = {
  staff: {
    row: "gap-3",
    circle: "size-13 border border-dashed border-grey-300 bg-slate-50",
    label: "type-ui-13 font-semibold text-green-ink",
    hint: "type-ui-12-17 text-slate-500",
    idle: HINTS.idle,
    add: "Upload photo",
  },
  group: {
    row: "gap-3.5",
    circle: "size-14",
    label: "type-ui-14-17 font-medium text-green-cta",
    hint: "type-ui-12-15 text-black-60",
    idle: "Optional · JPG or PNG, up to 5 MB",
    add: "Add group photo",
  },
};

export function PhotoUpload({ onChange, status = "idle", variant = "staff" }: PhotoUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const failed = status === "blocked" || status === "failed";
  const look = LOOKS[variant];
  const hint = status === "idle" || status === "ready" ? look.idle : HINTS[status];

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      showToast("error", "Choose a JPG or PNG photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      showToast("error", "That photo is over 5 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onChange?.(file);
  };

  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      className={cn("group flex items-center text-left", look.row)}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-clip rounded-full",
          look.circle,
        )}
      >
        {preview && !failed ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img src={preview} alt="" className="size-full object-cover" />
        ) : variant === "group" ? (
          <Image src="/images/group-photo-placeholder.png" alt="" width={56} height={56} />
        ) : (
          <Icon name="upload-photo-20" />
        )}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className={cn(look.label, "group-hover:underline")}>
          {preview ? "Change photo" : look.add}
        </span>
        <span
          role={failed ? "alert" : undefined}
          aria-live={failed ? undefined : "polite"}
          className={cn(failed ? "type-ui-13 text-danger-600" : look.hint)}
        >
          {hint}
        </span>
      </span>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png"
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </button>
  );
}
