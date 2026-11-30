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
// shift or one of your pick-up requests (C7 has no drawer frame). Pure. "Request shift" sends a
// pick-up request a manager approves.

export interface ShiftDrawerView {
  shift: OpenShift;
  status: { label: string; tone: StatePillTone };
  rows: { label: string; value: string }[];
  /** The Eligibility list (open shifts you haven't picked up). */
  checks: EligibilityCheck[] | null;
  note: { tone: DrawerNoteTone; icon?: IconName; text: string };
  /** Footer: Request shift (disabled when a check fails), Cancel request (pending), or Close only. */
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

/** Notes for shifts you can't request any more. */
const CLOSED_NOTES: Partial<Record<OpenShift["status"], ShiftDrawerView["note"]>> = {
  requested: { tone: "info", text: "You asked for this shift. It isn’t on your schedule yet." },
  filled: { tone: "neutral", text: "This shift has been filled." },
};

export function openShiftView(s: OpenShift, busy: BusyTime[]): ShiftDrawerView {
  const rows = details(s);
  const closed = CLOSED_NOTES[s.status];
  if (closed) {
    return {
      shift: s,
      status: OPEN_SHIFT_STATUS[s.status],
      rows,
      checks: null,
      note: closed,
      action: null,
    };
  }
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
          text: "Picking up this shift needs manager approval.",
        }
      : {
          tone: "danger",
          text: "You can’t pick up this shift. Ask your manager if you think this is wrong.",
        },
    action: { kind: "pickup", disabled: !ok },
  };
}

const REQUEST_NOTES: Record<PickupRequest["status"], ShiftDrawerView["note"]> = {
  pending: {
    tone: "info",
    text: "Waiting for your manager’s review. It isn’t on your schedule yet.",
  },
  approved: {
    tone: "success",
    icon: "tick-circle-green-18",
    text: "Approved. This shift is on your schedule.",
  },
  declined: { tone: "danger", text: "Your manager declined this request." },
  cancelled: { tone: "neutral", text: "You cancelled this request." },
};

export function requestView(r: PickupRequest): ShiftDrawerView {
  const note =
    r.status === "pending" && r.managerName
      ? {
          ...REQUEST_NOTES.pending,
          text: `Waiting for ${r.managerName}’s review. It isn’t on your schedule yet.`,
        }
      : REQUEST_NOTES[r.status];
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
