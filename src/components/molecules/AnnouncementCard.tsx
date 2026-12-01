import { Button } from "@/components/atoms";

// An announcement in its channel (Figma 137:43625): white-200, 16px radius, 20px padding, 8px
// gaps, 560px wide (narrower screens: full width), centred by its parent. "📣  Title" (Semi Bold
// 15/18 ink), the message (13/16 black-60), then "Posted by … · time · 0 of 23 acknowledged"
// (Medium 12/15 green-cta). Recipients asked to acknowledge get a "Got it" button (no Figma frame).
export interface AnnouncementCardProps {
  title: string;
  body?: string;
  author: string;
  time: string;
  /** Senders: "0 of 23 acknowledged". */
  acknowledged?: number;
  recipients?: number;
  /** A recipient who still has to tap "Got it". */
  canAcknowledge?: boolean;
  acknowledgedByMe?: boolean;
  acknowledging?: boolean;
  onAcknowledge?: () => void;
}

export function AnnouncementCard({
  title,
  body,
  author,
  time,
  acknowledged,
  recipients,
  canAcknowledge,
  acknowledgedByMe,
  acknowledging,
  onAcknowledge,
}: AnnouncementCardProps) {
  const footer = [
    `Posted by ${author}`,
    time,
    recipients !== undefined ? `${acknowledged ?? 0} of ${recipients} acknowledged` : null,
    acknowledgedByMe ? "You acknowledged this" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <article className="flex w-140 max-w-full flex-col gap-2 rounded-[16px] bg-white-200 p-5 duration-300 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2">
      <h3 className="type-ui-15-18 font-semibold whitespace-pre-wrap text-ink">{`📣  ${title}`}</h3>
      {body && <p className="type-ui-13-16 whitespace-pre-wrap text-black-60">{body}</p>}
      <p className="type-ui-12-15 font-medium text-green-cta">{footer}</p>
      {canAcknowledge && (
        <Button
          variant="cta"
          size="pill-compact"
          className="self-start"
          disabled={acknowledging}
          aria-busy={acknowledging}
          onClick={onAcknowledge}
        >
          Got it
        </Button>
      )}
    </article>
  );
}
