"use server";

import { ApiError, errorMessage } from "@/lib/auth/api";

import { commandCenter, getHomeTeam } from "./api";

// Home actions. The home profile panel's Notifications switch: PATCH /homes/{id}/notifications
// (mutes your push for this home's records and home-tagged chats; inbox items still arrive). The
// home page: acknowledge a home update (POST /home-updates/{id}/acknowledge, Figma 60:14383) and
// pick up an open shift (POST /shifts/{id}/pickup, Figma 60:14124).

export type HomeMuteResult = { ok: true; muted: boolean } | { ok: false; error: string };

export async function setHomeMuted(homeId: string, muted: boolean): Promise<HomeMuteResult> {
  try {
    const data = await commandCenter<{ notificationsMuted: boolean }>(
      `/homes/${encodeURIComponent(String(homeId))}/notifications`,
      { method: "PATCH", body: { muted: Boolean(muted) } },
    );
    return { ok: true, muted: data.notificationsMuted };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

export type HomeActionResult = { ok: true; at?: string } | { ok: false; error: string };

export async function acknowledgeUpdateAction(id: string): Promise<HomeActionResult> {
  try {
    const res = await commandCenter<{ acknowledgedAt?: string }>(
      `/home-updates/${encodeURIComponent(id)}/acknowledge`,
      { method: "POST" },
    );
    return { ok: true, at: res?.acknowledgedAt };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

/** A person on a home's team, for the View shift drawer (GET /homes/{id}/team). */
export interface ShiftTeammate {
  id: string;
  name: string;
  role?: string;
  isMe: boolean;
  onShift: boolean;
  /** ISO; set while on shift. */
  shiftEndsAt: string | null;
  /** ISO; their next shift. */
  nextShiftStartsAt: string | null;
}

export type HomeTeamResult = { ok: true; members: ShiftTeammate[] } | { ok: false; error: string };

type RawMember = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export async function homeTeamAction(homeId: string): Promise<HomeTeamResult> {
  try {
    const page = (await getHomeTeam(String(homeId))) as { items?: RawMember[] } | null;
    const members = (page?.items ?? []).flatMap((m): ShiftTeammate[] => {
      const id = text(m.id);
      const name =
        text(m.displayName) ?? [text(m.firstName), text(m.lastName)].filter(Boolean).join(" ");
      if (!id || !name) return [];
      return [
        {
          id,
          name,
          role: text(m.jobTitle),
          isMe: m.isMe === true,
          onShift: m.onShift === true,
          shiftEndsAt: text(m.shiftEndsAt) ?? null,
          nextShiftStartsAt: text(m.nextShiftStartsAt) ?? null,
        },
      ];
    });
    return { ok: true, members };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

// The API's reasons for refusing a pick-up (409 COMMAND_CENTER_CONFLICT, details.reason).
const PICKUP_REFUSED: Record<string, string> = {
  SHIFT_TAKEN: "Someone else picked up this shift first.",
  SHIFT_CANCELLED: "This shift was cancelled.",
  SHIFT_STARTED: "This shift has already started.",
  SHIFT_OVERLAP: "This shift overlaps one you already have.",
  TIME_OFF: "You have approved time off during this shift.",
};
const PICKUP_GONE: Record<string, ShiftGone> = {
  SHIFT_TAKEN: "taken",
  SHIFT_CANCELLED: "cancelled",
  SHIFT_STARTED: "started",
};

/** Why nobody can pick the shift up any more (Figma C6 126:29475 is "taken"). */
export type ShiftGone = "taken" | "cancelled" | "started";

export type PickupResult = { ok: true } | { ok: false; error: string; gone: ShiftGone | null };

/** Books the open shift for you straight away (no manager approval in the API). */
export async function pickupShiftAction(id: string): Promise<PickupResult> {
  try {
    await commandCenter(`/shifts/${encodeURIComponent(String(id))}/pickup`, { method: "POST" });
    return { ok: true };
  } catch (error) {
    const reason =
      error instanceof ApiError
        ? (error.details as { reason?: string } | undefined)?.reason
        : undefined;
    return {
      ok: false,
      error: (reason && PICKUP_REFUSED[reason]) || errorMessage(error),
      gone: (reason && PICKUP_GONE[reason]) || null,
    };
  }
}
