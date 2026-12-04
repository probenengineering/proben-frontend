"use client";

import { useState } from "react";

import { Icon } from "@/components/atoms";
import { cn } from "@/lib/utils";

import { FormField, type FormFieldProps } from "./FormField";

// A password FormField with a show/hide button in place of the lock icon (QA PBA-06; no Figma
// frame for the toggle yet). Uses the Figma "view" eye; it's dimmed while the password is hidden.
export type PasswordFieldProps = Omit<FormFieldProps, "type" | "iconRight">;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <FormField
      {...props}
      type={visible ? "text" : "password"}
      iconRight={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={props.id}
          className={cn(
            "-m-1 flex shrink-0 items-center rounded-sm p-1 transition-opacity",
            visible ? "opacity-100" : "opacity-60 hover:opacity-100",
          )}
        >
          <Icon name="view-18" size={18} />
        </button>
      }
    />
  );
}
