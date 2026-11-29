import type { TimeOffStatus } from "@/lib/time-off";

// The manager's answer in the time-off drawer. Declined (Figma "Manager response" 126:28250):
// danger-50, 12px radius, 14 × 12 padding, 6px gap, "Declined" (Semi Bold 13/18) over the note
// (14/20), both danger-700. Otherwise a "Manager response" section like Reason (126:27890): Semi
// Bold 14/20 slate-900 over 14/20 text, slate-500 while waiting. The API has no reviewer name or
// review date yet, so Figma's "by Grace Okafor · Aug 12" is left out.
export interface ManagerResponseProps {
  status: TimeOffStatus;
  feedback: string | null;
}

const TEXT: Record<Exclude<TimeOffStatus, "declined">, string> = {
  pending: "Waiting for your manager’s review.",
  approved: "Approved.",
  cancelled: "You cancelled this request.",
};

export function ManagerResponse({ status, feedback }: ManagerResponseProps) {
  if (status === "declined") {
    return (
      <div className="flex w-full flex-col gap-1.5 rounded-[12px] bg-danger-50 px-3.5 py-3 text-danger-700">
        <p className="type-ui-13 font-semibold">Declined</p>
        <p className="type-ui-14 whitespace-pre-line">
          {feedback ?? "Your manager didn’t add a note."}
        </p>
      </div>
    );
  }
  const note = status === "approved" && feedback ? feedback : TEXT[status];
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
