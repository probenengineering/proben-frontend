import type { InlineStatsProps, OpenShiftRowProps } from "@/components/molecules";

import {
  type BusyTime,
  eligibility,
  isEligible,
  matchesOpenShift,
  OPEN_SHIFT_STATUS,
  type OpenShift,
} from "./open-shifts";
import { PICKUP_REQUEST_STATUS, type PickupRequest } from "./pickup-requests";

// The Open shifts list's rows and counts (Figma C1 126:28840, My requests C7 126:29587), from the
// shifts or your requests, the search and the filter. The handlers come from the page.

type Row = OpenShiftRowProps & { key: string };

interface Narrowing {
  filter: string;
  query: string;
}

/** Open shifts: the role, the status, and Pick up shift (or a disabled "Picked up"). */
export function shiftRows(
  shifts: OpenShift[],
  {
    filter,
    query,
    booked,
    onView,
    onPickUp,
  }: Narrowing & {
    booked: BusyTime[];
    onView: (shift: OpenShift) => void;
    onPickUp: (shift: OpenShift) => void;
  },
): Row[] {
  return shifts
    .filter((s) => matchesOpenShift(s, filter, query))
    .map((s) => ({
      key: s.id,
      shift: s,
      detail: s.role,
      status: OPEN_SHIFT_STATUS[s.status],
      onView: () => onView(s),
      action:
        s.status === "picked"
          ? { label: "Picked up", disabled: true, onClick: () => {} }
          : {
              label: "Pick up shift",
              // A shift you can't take opens the drawer, which says why (C5 126:29327).
              onClick: () => (isEligible(eligibility(s, booked)) ? onPickUp(s) : onView(s)),
            },
    }));
}

/** My requests: "Submitted Nov 29", the status, and Cancel request while pending. */
export function requestRows(
  requests: PickupRequest[],
  {
    filter,
    query,
    onView,
    onCancel,
  }: Narrowing & {
    onView: (request: PickupRequest) => void;
    onCancel: (request: PickupRequest) => void;
  },
): Row[] {
  return requests
    .filter((r) => matchesOpenShift(r.shift, filter, query))
    .map((r) => ({
      key: r.id,
      shift: r.shift,
      detail: `Submitted ${r.submitted}`,
      status: PICKUP_REQUEST_STATUS[r.status],
      onView: () => onView(r),
      action:
        r.status === "pending"
          ? { label: "Cancel request", onClick: () => onCancel(r) }
          : undefined,
    }));
}

/** "3 available", then "0 pending requests" and "2 confirmed pickups" once requests exist. */
export function openShiftStats(
  shifts: OpenShift[],
  requests: PickupRequest[] | null,
): InlineStatsProps["stats"] {
  const available = shifts.filter((s) => s.status === "available").length;
  const stats: InlineStatsProps["stats"] = [
    { icon: "stat-calendar-16", value: available, label: "available" },
  ];
  if (!requests) return stats;
  const pending = requests.filter((r) => r.status === "pending").length;
  const approved = requests.filter((r) => r.status === "approved").length;
  return [
    ...stats,
    {
      icon: "stat-in-progress-16",
      value: pending,
      label: pending === 1 ? "pending request" : "pending requests",
    },
    {
      icon: "stat-completed-16",
      value: approved,
      label: approved === 1 ? "confirmed pickup" : "confirmed pickups",
    },
  ];
}
