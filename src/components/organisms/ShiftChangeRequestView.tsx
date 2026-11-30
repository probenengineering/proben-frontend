"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/atoms";
import {
  DrawerBackHeader,
  DrawerNote,
  FormSelectField,
  FormTextAreaField,
  FormTextField,
} from "@/components/molecules";
import type { ShiftTeammate } from "@/lib/command-center/home-actions";
import {
  requestShiftChangeAction,
  type ShiftChangeType,
} from "@/lib/command-center/shift-change-actions";
import { localDateTime } from "@/lib/command-center/time";
import { changeTimeInstants, swapChoices } from "@/lib/shift-change";
import type { ShiftDetail } from "@/lib/shift-detail";
import { showToast } from "@/lib/toast";

// Request a shift change (Figma 10.4 126:27044): "‹ Back to shift" (Semi Bold 13/18 green-ink)
// with the ✕; title Semi Bold 20/28; the shift line (14/20 slate-500); Type of change; Swap with
// (a teammate's upcoming shift, with "Daniel must accept…" under it) or, for a new time, New start
// and New end time (no Figma frame); Reason; the grey note. 18px gaps. Footer: Cancel (back to the
// shift) and Send request, which sends POST /shifts/{id}/change-requests; `onSent` gets the
// reviewing manager's name for the 10.5 toast.
export interface ShiftChangeRequestViewProps {
  detail: ShiftDetail;
  /** The home's team; null while loading. */
  team: ShiftTeammate[] | null;
  /** The team couldn't load. */
  teamFailed?: boolean;
  onBack: () => void;
  onClose: () => void;
  onSent: (managerName: string | null) => void;
}

const TYPES: { label: string; type: ShiftChangeType }[] = [
  { label: "Swap with a teammate", type: "swap" },
  { label: "Give up this shift", type: "give_up" },
  { label: "Change the start or end time", type: "change_time" },
];

export function ShiftChangeRequestView({
  detail,
  team,
  teamFailed,
  onBack,
  onClose,
  onSent,
}: ShiftChangeRequestViewProps) {
  const [type, setType] = useState([TYPES[0].label]);
  const [swapWith, setSwapWith] = useState<string[]>([]);
  const [start, setStart] = useState(localDateTime(detail.startsAt, detail.timeZone).slice(11));
  const [end, setEnd] = useState(localDateTime(detail.endsAt, detail.timeZone).slice(11));
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, startSend] = useTransition();

  const kind = TYPES.find((t) => t.label === type[0])?.type ?? "swap";
  const choices = swapChoices(team, detail.timeZone, detail.id);
  const chosen = choices.find((c) => c.label === swapWith[0]);

  const send = () => {
    if (kind === "swap" && !chosen) return setError("Choose a teammate to swap with.");
    if (kind === "change_time" && (!start || !end)) {
      return setError("Choose the new start and end times.");
    }
    startSend(async () => {
      const result = await requestShiftChangeAction(detail.id, {
        type: kind,
        swapShiftId: chosen?.id,
        ...(kind === "change_time" ? changeTimeInstants(detail, start, end) : {}),
        reason,
      });
      if (!result.ok) return void showToast("error", result.error);
      onSent(result.managerName);
    });
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-4.5 overflow-y-auto px-7 py-6">
        <DrawerBackHeader onBack={onBack} onClose={onClose} />
        <h2 className="type-ui-20 font-semibold text-slate-900">Request a shift change</h2>
        <p className="type-ui-14 text-slate-500">{detail.summary}</p>
        <FormSelectField
          label="Type of change"
          placeholder="Choose a type of change"
          options={TYPES.map((t) => t.label)}
          value={type}
          onChange={(next) => {
            setType(next);
            setError(null);
          }}
        />
        {kind === "swap" && (
          <FormSelectField
            label="Swap with"
            placeholder={
              team === null
                ? "Loading teammates…"
                : choices.length
                  ? "Choose a teammate"
                  : teamFailed
                    ? "Couldn’t load your teammates"
                    : "No teammates with upcoming shifts"
            }
            options={choices.map((c) => c.label)}
            value={swapWith}
            disabled={choices.length === 0}
            error={error}
            helper={`${chosen?.first ?? "Your teammate"} must accept before your manager reviews it.`}
            onChange={(next) => {
              setSwapWith(next);
              setError(null);
            }}
          />
        )}
        {kind === "change_time" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormTextField
              label="New start time"
              type="time"
              value={start}
              onChange={(v) => {
                setStart(v);
                setError(null);
              }}
              error={error}
            />
            <FormTextField label="New end time" type="time" value={end} onChange={setEnd} />
          </div>
        )}
        <FormTextAreaField
          label="Reason"
          value={reason}
          onChange={setReason}
          placeholder="Tell your manager why"
        />
        <DrawerNote tone="neutral">You keep this shift until the change is approved.</DrawerNote>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-7 pt-4 pb-5">
        <Button variant="outline" size="pill-lg" className="min-w-0 flex-1" onClick={onBack}>
          Cancel
        </Button>
        <Button
          variant="green"
          size="pill-lg"
          className="min-w-0 flex-1"
          disabled={sending}
          onClick={send}
        >
          {sending ? "Sending…" : "Send request"}
        </Button>
      </div>
    </>
  );
}
