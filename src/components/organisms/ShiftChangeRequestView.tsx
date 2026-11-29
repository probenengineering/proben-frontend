"use client";

import { useState } from "react";

import { Button, Icon } from "@/components/atoms";
import { DrawerNote, FormSelectField, FormTextAreaField } from "@/components/molecules";
import type { ShiftTeammate } from "@/lib/command-center/home-actions";
import { dayKey, formatDay } from "@/lib/command-center/time";
import type { ShiftDetail } from "@/lib/shift-detail";
import { showToast } from "@/lib/toast";

// Request a shift change (Figma 10.4 126:27044): "‹ Back to shift" (Semi Bold 13/18 green-ink)
// with the ✕; title Semi Bold 20/28; the shift line (14/20 slate-500); Type of change; Swap with
// (a teammate and their next shift, with "Daniel must accept…" under it); Reason; the grey note.
// 18px gaps. Footer: Cancel (back to the shift) and Send request. There's no API for shift change
// requests yet (docs/command-center.md), so Send says so instead of the 10.5 "sent" toast.
export interface ShiftChangeRequestViewProps {
  detail: ShiftDetail;
  /** The home's team; null while loading. */
  team: ShiftTeammate[] | null;
  /** The team couldn't load. */
  teamFailed?: boolean;
  onBack: () => void;
  onClose: () => void;
}

const SWAP = "Swap with a teammate";
const TYPES = [SWAP, "Give up this shift", "Change the start or end time"];

export function ShiftChangeRequestView({
  detail,
  team,
  teamFailed,
  onBack,
  onClose,
}: ShiftChangeRequestViewProps) {
  const [type, setType] = useState([SWAP]);
  const [swapWith, setSwapWith] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const swap = type[0] === SWAP;
  const day = (iso: string) => {
    const key = dayKey(iso, detail.timeZone);
    return `${formatDay(key, { weekday: "short" })}, ${formatDay(key, { day: "numeric" })} ${formatDay(key, { month: "short" })}`;
  };
  const choices = (team ?? [])
    .filter((m) => !m.isMe && m.nextShiftStartsAt)
    .map((m) => ({
      label: `${m.name} · ${day(m.nextShiftStartsAt!)}`,
      first: m.name.split(" ")[0],
    }));
  const chosen = choices.find((c) => c.label === swapWith[0]);

  const send = () => {
    if (swap && !chosen) return setError("Choose a teammate to swap with.");
    showToast("error", "Shift change requests aren’t available yet.");
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-4.5 overflow-y-auto px-7 py-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="type-ui-13 font-semibold text-green-ink underline-offset-2 hover:underline"
          >
            ‹ Back to shift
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
        <h2 className="type-ui-20 font-semibold text-slate-900">Request a shift change</h2>
        <p className="type-ui-14 text-slate-500">{detail.summary}</p>
        <FormSelectField
          label="Type of change"
          placeholder="Choose a type of change"
          options={TYPES}
          value={type}
          onChange={(next) => {
            setType(next);
            setError(null);
          }}
        />
        {swap && (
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
        <Button variant="green" size="pill-lg" className="min-w-0 flex-1" onClick={send}>
          Send request
        </Button>
      </div>
    </>
  );
}
