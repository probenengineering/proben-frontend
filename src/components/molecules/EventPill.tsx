// Grey pill in a chat thread (Figma 137:38263 "Today", 137:38265 "Alison created the group …"):
// white-200 fill, 999px, 12px × 6px padding, Inter 12/15 black-60. Centred by its parent.
export interface EventPillProps {
  children: string;
}

export function EventPill({ children }: EventPillProps) {
  return (
    <p className="max-w-full rounded-full bg-white-200 px-3 py-1.5 text-center type-ui-12-15 text-black-60 duration-300 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
      {children}
    </p>
  );
}
