import { formatDay } from "@/lib/command-center/time";
import type { TimeOffStatus } from "@/lib/time-off";

// The manager's answer in the time-off drawer. Declined (Figma "Manager response" 126:28250):
// danger-50, 12px radius, 14 × 12 padding, 6px gap, "Declined" (Semi Bold 13/18) over the note
// (14/20), both danger-700. Otherwise a "Manager response" section like Reason (126:27890): Semi
// Bold 14/20 slate-900 over 14/20 text, slate-500 while waiting ("Waiting for Grace Okafor's
// review.", 126:27892). Declined reads "Declined by Grace Okafor · Aug 12" (126:28251).
export interface ManagerResponseProps {
  status: TimeOffStatus;
  feedback: string | null;
  /** The reviewing (or reviewer) manager's name. */
  managerName?: string | null;
  /** "2026-08-12", when reviewed. */
  reviewed?: string | null;
}

/** "by Grace Okafor · Aug 12" (either part may be missing). */
function byline(name?: string | null, day?: string | null) {
  const when = day ? formatDay(day, { month: "short", day: "numeric" }) : "";
  return [name ? ` by ${name}` : "", when ? ` · ${when}` : ""].join("");
}

export function ManagerResponse({ status, feedback, managerName, reviewed }: ManagerResponseProps) {
  if (status === "declined") {
    return (
      <div className="flex w-full flex-col gap-1.5 rounded-[12px] bg-danger-50 px-3.5 py-3 text-danger-700">
        <p className="type-ui-13 font-semibold">{`Declined${byline(managerName, reviewed)}`}</p>
        <p className="type-ui-14 whitespace-pre-line">
          {feedback ?? "Your manager didn’t add a note."}
        </p>
      </div>
    );
  }
  const text: Record<Exclude<TimeOffStatus, "declined">, string> = {
    pending: `Waiting for ${managerName ? `${managerName}’s` : "your manager’s"} review.`,
    approved: `Approved${byline(managerName, reviewed)}.`,
    cancelled: "You cancelled this request.",
  };
  const note = status === "approved" && feedback ? feedback : text[status];
  return (
    <section className="flex flex-col gap-2">
      <h3 className="type-ui-14 font-semibold text-slate-900">Manager response</h3>
      <p
        className={`type-ui-14 whitespace-pre-line ${status === "approved" && feedback ? "text-grey-700" : "text-slate-500"}`}
      >
        {note}
      </p>
    </section>
  );
}
