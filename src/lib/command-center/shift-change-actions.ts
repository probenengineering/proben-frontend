"use server";

import { errorMessage } from "@/lib/auth/api";

import { commandCenter } from "./api";

// Request a change to one of your shifts (View shift › Request change, Figma 10.4 126:27044):
// POST /shifts/{id}/change-requests. A swap waits for the teammate to accept, then a manager; giving
// up or changing the time goes straight to a manager. You keep the shift until it's approved.

export type ShiftChangeType = "swap" | "give_up" | "change_time";

export interface ShiftChangeInput {
  type: ShiftChangeType;
  /** The teammate's shift (swap). */
  swapShiftId?: string;
  /** ISO (change_time). */
  startsAt?: string;
  endsAt?: string;
  reason: string;
}

export type ShiftChangeResult =
  { ok: true; managerName: string | null } | { ok: false; error: string };

const TYPES: ShiftChangeType[] = ["swap", "give_up", "change_time"];
const ISO = (v: unknown) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : undefined);

export async function requestShiftChangeAction(
  shiftId: string,
  input: ShiftChangeInput,
): Promise<ShiftChangeResult> {
  const type = TYPES.includes(input.type) ? input.type : null;
  if (!type) return { ok: false, error: "Choose a type of change." };
  const body: Record<string, string> = {
    type,
    reason: String(input.reason ?? "")
      .trim()
      .slice(0, 1000),
  };
  if (type === "swap") {
    if (!input.swapShiftId) return { ok: false, error: "Choose a teammate to swap with." };
    body.swapShiftId = String(input.swapShiftId);
  }
  if (type === "change_time") {
    const startsAt = ISO(input.startsAt);
    const endsAt = ISO(input.endsAt);
    if (!startsAt || !endsAt) return { ok: false, error: "Choose the new start and end times." };
    body.startsAt = startsAt;
    body.endsAt = endsAt;
  }
  try {
    const created = await commandCenter<{ reviewingManagerName?: string | null }>(
      `/shifts/${encodeURIComponent(String(shiftId))}/change-requests`,
      { method: "POST", body },
    );
    return { ok: true, managerName: created?.reviewingManagerName?.trim() || null };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
