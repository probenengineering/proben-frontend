"use client";

import { useState } from "react";

import { Icon, type IconName } from "@/components/atoms";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui";
import { cn } from "@/lib/utils";

// The + beside the inbox tabs and its menu (Figma "Tab add" 137:36910, "New menu" 137:40623).
// Trigger: 34px, white, black-10 border, 16px radius, 8px padding, 16px plus. Menu: 224px, white,
// white-400 border, 16px radius, 4px padding (8px sides inside), no shadow; 6px below the +, its
// right edge 30px past the +'s. Rows as the message actions menu: 8px padding, 4px radius, 12px
// gap, 14px icon, Inter Medium 14/1.45 -2% grey-700.
export interface InboxNewMenuItem<T extends string> {
  id: T;
  icon: IconName;
  label: string;
}

export interface InboxNewMenuProps<T extends string> {
  items: InboxNewMenuItem<T>[];
  onSelect: (id: T) => void;
}

export function InboxNewMenu<T extends string>({ items, onSelect }: InboxNewMenuProps<T>) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="New"
        className="flex size-8.5 shrink-0 items-center justify-center rounded-[16px] border border-black-10 bg-white p-2 transition-[background-color,scale] hover:bg-white-200 active:scale-95 motion-reduce:active:scale-100"
      >
        {/* Turns into an × while the menu is open. */}
        <Icon
          name="plus-16"
          size={16}
          className={cn(
            "transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-45",
          )}
        />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        alignOffset={-30}
        sideOffset={6}
        className="w-56 gap-0 rounded-[16px] border border-white-400 bg-white p-1 shadow-none ring-0"
      >
        <div role="menu" aria-label="New" className="flex flex-col px-2">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSelect(item.id);
              }}
              className="flex w-full items-center gap-3 rounded-[4px] p-2 text-left type-paragraph-sm font-medium tracking-[-0.02em] text-grey-700 outline-none hover:bg-white-200 focus-visible:bg-white-200"
            >
              <Icon name={item.icon} size={14} />
              {item.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
