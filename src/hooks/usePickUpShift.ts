"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { requestPickupAction, type ShiftGone } from "@/lib/command-center/home-actions";
import type { BusyTime, OpenShift } from "@/lib/open-shifts";
import { showActionToast, showToast } from "@/lib/toast";

/**
 * Asking to pick up open shifts (Figma C3 126:29097 → C4 126:29220). `confirming` is the shift in
 * "Request this shift?"; `pickUp` sends the request (POST /shifts/{id}/pickup-requests), which a
 * manager approves. A shift asked for here shows as Pending / Requested straight away (`all`)
 * until the refreshed list has the request too. The toast's View opens My requests
 * (`onViewRequests`). A shift that went meanwhile (taken, cancelled, started) sets `gone` for the
 * "already been filled" dialog (C6 126:29475) and refreshes the list. `onSettled` runs after a
 * request or a gone shift (the page closes the drawer).
 */
export function usePickUpShift(
  shifts: OpenShift[],
  busy: BusyTime[],
  onSettled: () => void,
  onViewRequests: () => void,
) {
  const router = useRouter();
  const [asked, setAsked] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<OpenShift | null>(null);
  const [gone, setGone] = useState<{ shift: OpenShift; reason: ShiftGone } | null>(null);
  const [pending, startPickUp] = useTransition();

  const all = shifts.map((s) =>
    s.status === "available" && asked.includes(s.id) ? { ...s, status: "requested" as const } : s,
  );

  const pickUp = () => {
    const target = confirming;
    if (!target) return;
    startPickUp(async () => {
      const result = await requestPickupAction(target.id);
      setConfirming(null);
      if (!result.ok) {
        if (!result.gone) return void showToast("error", result.error);
        onSettled();
        setGone({ shift: target, reason: result.gone });
        router.refresh();
        return;
      }
      onSettled();
      setAsked((ids) => [...ids, target.id]);
      showActionToast(
        "Request sent. Your request to pick up this shift has been sent for approval.",
        "View",
        onViewRequests,
      );
      router.refresh();
    });
  };

  const clearGone = () => setGone(null);
  return { all, booked: busy, confirming, setConfirming, pending, pickUp, gone, clearGone };
}
