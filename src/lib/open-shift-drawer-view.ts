import type { IconName, StatePillTone } from "@/components/atoms";
import type { DrawerNoteTone } from "@/components/molecules";

import {
  type BusyTime,
  type EligibilityCheck,
  eligibility,
  isEligible,
  OPEN_SHIFT_STATUS,
  type OpenShift,
} from "./open-shifts";
import { PICKUP_REQUEST_STATUS, type PickupRequest } from "./pickup-requests";

// What the Open shifts drawer shows (Figma C2 126:29053, not eligible C5 126:29434), built from a
// shift or one of your pick-up requests (C7 has no drawer frame). Pure.

export interface ShiftDrawerView {
  shift: OpenShift;
  status: { label: string; tone: StatePillTone };
  rows: { label: string; value: string }[];
  /** The Eligibility list (open shifts you haven't picked up). */
  checks: EligibilityCheck[] | null;
  note: { tone: DrawerNoteTone; icon?: IconName; text: string };
  /** Footer: Pick up shift (disabled when a check fails), Cancel request (pending), or Close only. */
  action: { kind: "pickup"; disabled: boolean } | { kind: "cancel"; request: PickupRequest } | null;
}

function details(s: OpenShift) {
  return [
    s.address && { label: "Address", value: s.address },
    { label: "Role", value: s.role },
    { label: "Duration", value: s.duration },
    s.instructions && { label: "Instructions", value: s.instructions },
  ].filter((row) => !!row);
}

export function openShiftView(s: OpenShift, busy: BusyTime[]): ShiftDrawerView {
  const rows = details(s);
  if (s.status === "picked") {
    return {
      shift: s,
      status: OPEN_SHIFT_STATUS.picked,
      rows,
      checks: null,
      note: {
        tone: "success",
        icon: "tick-circle-green-18",
        text: "You picked up this shift. It’s on your schedule.",
      },
      action: null,
    };
  }
  const checks = eligibility(s, busy);
  const ok = isEligible(checks);
  return {
    shift: s,
    status: OPEN_SHIFT_STATUS.available,
    rows,
    checks,
    note: ok
      ? {
          tone: "info",
          icon: "info-blue-18",
          text: "Picking up this shift adds it to your schedule.",
        }
      : {
          tone: "danger",
          text: "You can’t pick up this shift. Ask your manager if you think this is wrong.",
        },
    action: { kind: "pickup", disabled: !ok },
  };
}

const REQUEST_NOTES: Record<PickupRequest["status"], ShiftDrawerView["note"]> = {
  pending: { tone: "info", text: "Waiting for your manager. It isn’t on your schedule yet." },
  approved: {
    tone: "success",
    icon: "tick-circle-green-18",
    text: "Approved. This shift is on your schedule.",
  },
  declined: { tone: "danger", text: "Your manager declined this request." },
  cancelled: { tone: "neutral", text: "You cancelled this request." },
};

export function requestView(r: PickupRequest): ShiftDrawerView {
  const note = REQUEST_NOTES[r.status];
  return {
    shift: r.shift,
    status: PICKUP_REQUEST_STATUS[r.status],
    rows: [...details(r.shift), { label: "Submitted", value: r.submitted }],
    checks: null,
    note:
      r.status === "declined" && r.feedback ? { ...note, text: `Declined: ${r.feedback}` } : note,
    action: r.status === "pending" ? { kind: "cancel", request: r } : null,
  };
}
