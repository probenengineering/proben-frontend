import { Icon } from "@/components/atoms";

// The top of a step inside the View shift drawer (Figma 10.4 126:27046): "‹ Back to shift"
// (Semi Bold 13/18 green-ink) on the left and the 38px outline ✕ on the right.
export interface DrawerBackHeaderProps {
  onBack: () => void;
  onClose: () => void;
  /** "‹ Back to shift" by default. */
  backLabel?: string;
}

export function DrawerBackHeader({
  onBack,
  onClose,
  backLabel = "‹ Back to shift",
}: DrawerBackHeaderProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onBack}
        className="type-ui-13 font-semibold text-green-ink underline-offset-2 hover:underline"
      >
        {backLabel}
      </button>
      <span className="flex-1" />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-9.5 items-center justify-center rounded-full border border-grey-300 bg-white transition-[background-color,scale] hover:bg-slate-50 active:scale-95 motion-reduce:active:scale-100"
      >
        <Icon name="close-circle-20" />
      </button>
    </div>
  );
}
