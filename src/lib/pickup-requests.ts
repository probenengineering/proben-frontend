import type { StatePillTone } from "@/components/atoms";

import { dayKey, formatDay } from "./command-center/time";
import type { ApiShift } from "./command-center/types";
import { type OpenShift, toOpenShift } from "./open-shifts";

// Your requests to pick up open shifts (Open shifts › View: My requests, Figma C7 126:29587).
// The API has none yet: a pick-up books straight away (POST /shifts/{id}/pickup).
// `ApiPickupRequest` is the shape asked for in docs/command-center.md R60, and the loader returns
// null (the View pill hidden) until it exists. Pure, for the server loader and the client alike.

export type PickupRequestStatus = "pending" | "approved" | "declined" | "cancelled";

export interface ApiPickupRequest {
  id: string;
  status: PickupRequestStatus;
  createdAt: string;
  reviewedAt?: string | null;
  /** The manager's note when declining. */
  feedback?: string | null;
  shift: ApiShift;
}

export interface PickupRequest {
  id: string;
  status: PickupRequestStatus;
  /** "Nov 29". */
  submitted: string;
  feedback?: string;
  shift: OpenShift;
}

/** Pending (126:29637), Approved (126:29653), Declined (126:29668); Cancelled has no frame. */
export const PICKUP_REQUEST_STATUS: Record<
  PickupRequestStatus,
  { label: string; tone: StatePillTone }
> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export function toPickupRequest(r: ApiPickupRequest, tz: string): PickupRequest {
  const zone = r.shift.home?.details?.timezone ?? tz;
  return {
    id: r.id,
    status: r.status,
    submitted: formatDay(dayKey(r.createdAt, zone), { month: "short", day: "numeric" }),
    feedback: r.feedback?.trim() || undefined,
    shift: toOpenShift(r.shift, tz),
  };
}
