"use client";

import { cn } from "@/lib/utils";

// Staff filter chips in Add members (Figma 137:39609): one row, 8px apart (scrolls sideways when
// there are many homes); each 12px × 6px, 999px, Inter Medium 12/15. Selected: green-cta fill,
// white text; others: black-10 border, ink.
export interface FilterChipOption {
  id: string;
  label: string;
}

export interface FilterChipsProps {
  label: string;
  options: FilterChipOption[];
  value: string;
  onChange: (id: string) => void;
}

export function FilterChips({ label, options, value, onChange }: FilterChipsProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex w-full shrink-0 [scrollbar-width:none] gap-2 overflow-x-auto"
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 type-ui-12-15 font-medium whitespace-nowrap transition-[background-color,border-color,color,scale] active:scale-95 motion-reduce:active:scale-100",
              selected
                ? "border-green-cta bg-green-cta text-white"
                : "border-black-10 bg-white text-ink hover:bg-white-200",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
