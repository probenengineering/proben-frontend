"use server";

import { refresh } from "next/cache";

import { errorMessage } from "@/lib/auth/api";

import { commandCenter } from "./api";

// Withdraw a pending pick-up request (Open shifts › My requests, Figma C7 126:29587). The endpoint
// is the one proposed in docs/command-center.md R60; it isn't in the API yet, and the My requests
// view stays hidden until it is. Refreshes the list.

export type CancelPickupResult = { ok: true } | { ok: false; error: string };

export async function cancelPickupRequestAction(id: string): Promise<CancelPickupResult> {
  try {
    await commandCenter(`/shift-pickup-requests/${encodeURIComponent(String(id))}/cancel`, {
      method: "POST",
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
