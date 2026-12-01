import { InitialsAvatar } from "@/components/atoms";

// Someone picked in "Add members" (Figma "Member Chip" 137:36272): white-200 pill, black-10
// border, 4px left / 10px right / 4px padding, 6px gap. 24px avatar, first name Inter Medium 13
// ink, then a ✕ (11px black-60) that removes them.
export interface MemberChipProps {
  /** Full name: for the avatar and the remove label. */
  name: string;
  /** Shown on the chip, e.g. "John". */
  label: string;
  onRemove: () => void;
}

export function MemberChip({ name, label, onRemove }: MemberChipProps) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-black-10 bg-white-200 py-1 pr-2.5 pl-1 duration-150 motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:fade-in">
      <InitialsAvatar name={name} size={24} />
      <span className="type-ui-13-16 font-medium text-ink">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
        className="type-ui-11-13 text-black-60 hover:text-ink"
      >
        ✕
      </button>
    </span>
  );
}
