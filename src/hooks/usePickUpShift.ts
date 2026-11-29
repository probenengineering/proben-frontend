"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { pickupShiftAction, type ShiftGone } from "@/lib/command-center/home-actions";
import { type BusyTime, type OpenShift, pickedBusy } from "@/lib/open-shifts";
import { showActionToast, showToast } from "@/lib/toast";

/**
 * Picking up open shifts (Figma C3 126:29097 → C4 126:29220). `confirming` is the shift in the
 * "Pick up this shift?" dialog; `pickUp` books it (POST /shifts/{id}/pickup). A shift picked up
 * here stays listed as Picked up (`all`) once the server's list drops it, and counts as booked
 * time for the other shifts' "No conflict" check (`booked`). The toast's View opens My schedule.
 * A shift that went meanwhile (taken, cancelled, started) sets `gone` for the "already been
 * filled" dialog (C6 126:29475) and refreshes the list. `onSettled` runs after a pick-up or a
 * gone shift (the page closes the drawer).
 */
export function usePickUpShift(shifts: OpenShift[], busy: BusyTime[], onSettled: () => void) {
  const router = useRouter();
  const [picked, setPicked] = useState<OpenShift[]>([]);
  const [confirming, setConfirming] = useState<OpenShift | null>(null);
  const [gone, setGone] = useState<{ shift: OpenShift; reason: ShiftGone } | null>(null);
  const [pending, startPickUp] = useTransition();

  const pickedIds = new Set(picked.map((s) => s.id));
  const all = [...shifts.filter((s) => !pickedIds.has(s.id)), ...picked].sort(
    (a, b) => a.startsAt - b.startsAt,
  );
  const booked = [...busy, ...picked.map(pickedBusy)];

  const pickUp = () => {
    const target = confirming;
    if (!target) return;
    startPickUp(async () => {
      const result = await pickupShiftAction(target.id);
      setConfirming(null);
      if (!result.ok) {
        if (!result.gone) return void showToast("error", result.error);
        onSettled();
        setGone({ shift: target, reason: result.gone });
        router.refresh();
        return;
      }
      onSettled();
      setPicked((list) => [...list, { ...target, status: "picked" }]);
      showActionToast("Shift picked up. It’s on your schedule now.", "View", () =>
        router.push("/schedule"),
      );
    });
  };

  const clearGone = () => setGone(null);
  return { all, booked, confirming, setConfirming, pending, pickUp, gone, clearGone };
}
