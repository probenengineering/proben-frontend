"use client";

import { useOptimistic, useState, useTransition } from "react";

import { cancelPickupRequestAction } from "@/lib/command-center/pickup-request-actions";
import type { PickupRequest } from "@/lib/pickup-requests";
import { showToast } from "@/lib/toast";

/**
 * Cancelling pending pick-up requests (Open shifts › My requests, Figma C7 126:29587).
 * `confirming` is the request in "Cancel this request?"; `cancel` shows it as Cancelled straight
 * away and withdraws it (the list refreshes from the server after).
 */
export function useCancelPickupRequest(list: PickupRequest[] | null) {
  const [requests, markCancelled] = useOptimistic(list ?? [], (items, id: string) =>
    items.map((r) => (r.id === id ? { ...r, status: "cancelled" as const } : r)),
  );
  const [confirming, setConfirming] = useState<PickupRequest | null>(null);
  const [cancelling, startCancel] = useTransition();

  const cancel = () => {
    const target = confirming;
    if (!target) return;
    startCancel(async () => {
      markCancelled(target.id);
      const result = await cancelPickupRequestAction(target.id);
      setConfirming(null);
      showToast(result.ok ? "success" : "error", result.ok ? "Request cancelled." : result.error);
    });
  };

  return { requests, confirming, setConfirming, cancelling, cancel };
}
