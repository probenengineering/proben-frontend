"use client";

import { useId } from "react";

import { Toggle } from "@/components/atoms";

// "Group settings · admins & managers" in Create a group (Figma 137:38922): white-200, 14px
// radius and padding, 12px gaps. Title Medium 12/15 black-60; each row: label (Medium 14/17 ink)
// over a hint (12/15 black-60), 2px apart, then the mini toggle, 12px between.
export interface GroupSetting {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export interface GroupSettingsPanelProps {
  title?: string;
  settings: GroupSetting[];
  /** Just the rows, no grey box or title ("Require acknowledgement", Figma 137:43297). */
  plain?: boolean;
}

function Row({ label, hint, checked, onCheckedChange }: GroupSetting) {
  const id = useId();
  return (
    <div className="flex w-full items-center gap-3">
      <label htmlFor={id} className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="type-ui-14-17 font-medium text-ink">{label}</span>
        <span className="type-ui-12-15 text-black-60">{hint}</span>
      </label>
      <Toggle id={id} tone="mini" checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export function GroupSettingsPanel({
  title = "Group settings · admins & managers",
  settings,
  plain,
}: GroupSettingsPanelProps) {
  if (plain) {
    return (
      <>
        {settings.map((setting) => (
          <Row key={setting.id} {...setting} />
        ))}
      </>
    );
  }
  return (
    <div className="flex w-full flex-col gap-3 rounded-[14px] bg-white-200 p-3.5">
      <p className="type-ui-12-15 font-medium text-black-60">{title}</p>
      {settings.map((setting) => (
        <Row key={setting.id} {...setting} />
      ))}
    </div>
  );
}
