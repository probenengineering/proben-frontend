// A group's settings in Group info (Figma 137:42280): white-200, 12px radius, 14px padding, 10px
// gaps; one Inter 13/16 ink line each, e.g. "Only admins can post · Off".
export interface GroupSettingsSummaryProps {
  lines: string[];
}

export function GroupSettingsSummary({ lines }: GroupSettingsSummaryProps) {
  return (
    <div className="flex w-full flex-col gap-2.5 rounded-[12px] bg-white-200 p-3.5 type-ui-13-16 text-ink">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}
