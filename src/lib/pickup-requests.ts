import type { StatePillTone } from "@/components/atoms";

import { dayKey, formatDay } from "./command-center/time";
import type { ApiShift } from "./command-center/types";
import { type OpenShift, toOpenShift } from "./open-shifts";

// Your requests to pick up open shifts (Open shifts › View: My requests, Figma C7 126:29587),
// from GET /shift-pickup-requests. Pure, for the server loader and the client alike.

export type PickupRequestStatus = "pending" | "approved" | "declined" | "cancelled";

export interface ApiPickupRequest {
  id: string;
  status: PickupRequestStatus;
  createdAt: string;
  reviewedAt?: string | null;
  /** The manager's note when declining. */
  feedback?: string | null;
  /** Null when the home has no manager on file. */
  reviewingManagerName?: string | null;
  shift: ApiShift;
}

export interface PickupRequest {
  id: string;
  status: PickupRequestStatus;
  /** "Nov 29". */
  submitted: string;
  feedback?: string;
  /** "Grace Okafor". */
  managerName?: string;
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
    managerName: r.reviewingManagerName?.trim() || undefined,
    shift: toOpenShift(r.shift, tz),
  };
}
