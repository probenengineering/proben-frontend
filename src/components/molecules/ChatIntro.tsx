// The opener in a chat nobody has written in yet (Figma 137:38269 group, 137:41626 direct):
// 40px padding, centred, 6px gap; Inter Medium 16/19 ink over 13/16 black-60.
export interface ChatIntroProps {
  title: string;
  text: string;
}

export function ChatIntro({ title, text }: ChatIntroProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-10 text-center delay-75 duration-500 motion-safe:animate-in motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-2">
      <p className="type-ui-16-19 font-medium text-ink">{title}</p>
      <p className="type-ui-13-16 text-black-60">{text}</p>
    </div>
  );
}
