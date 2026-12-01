"use client";

import { type ReactNode, useId } from "react";

import { cn } from "@/lib/utils";

import { type FieldTone, FormFieldShell } from "./FormFieldShell";

// Figma "Textarea" (103:18319): the field shell with a 104px box (grey-300 border, 12px radius,
// 14 × 12 padding), Inter 14/20 slate-900, grey-400 placeholder. Focus and error as text fields.
export interface FormTextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: ReactNode;
  /** Helper under the box, e.g. "Optional." (hidden while there's an error). */
  helper?: ReactNode;
  /** "dialog": Create a group (Figma 137:36927): 76px box, black-10 border, 14/17 ink. */
  tone?: FieldTone;
  /** Dialog tone, 96px instead of 76px (New announcement message, Figma 137:43272). */
  tall?: boolean;
}

export function FormTextAreaField({
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  helper,
  tone = "form",
  tall,
}: FormTextAreaFieldProps) {
  const id = useId();
  return (
    <FormFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      tone={tone}
    >
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={!!error || undefined}
        aria-required={required || undefined}
        className={cn(
          "w-full resize-none rounded-[12px] border bg-white px-3.5 py-3 outline-none",
          tone === "dialog"
            ? (tall ? "h-24 " : "h-19 ") +
                "border-black-10 type-ui-14-17 text-ink placeholder:text-black-40 focus:border-green-cta"
            : cn(
                "h-26 type-ui-14 text-slate-900 placeholder:text-grey-400",
                error
                  ? "border-danger-300"
                  : "border-grey-300 focus:border-[1.5px] focus:border-green-500 focus:shadow-field-focus",
              ),
        )}
      />
    </FormFieldShell>
  );
}
