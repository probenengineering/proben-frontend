"use server";

import { errorMessage } from "@/lib/auth/api";

import { commandCenter } from "./api";

// View shift drawer reads and writes: who's working alongside you (GET /shifts/{id}/team: other
// people at the home whose shifts overlap this one) and Report an issue on a completed shift
// (POST /attendance/{id}/issues; only the person who worked it).

/** A teammate on the same shift ("Daniel Mensah · Direct Support Professional · until 3:00 PM"). */
export interface ShiftCrewMember {
  id: string;
  name: string;
  role?: string;
  /** ISO. */
  endsAt: string | null;
}

export type ShiftTeamResult =
  { ok: true; members: ShiftCrewMember[] } | { ok: false; error: string };

type Raw = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export async function shiftTeamAction(shiftId: string): Promise<ShiftTeamResult> {
  try {
    const page = await commandCenter<{ items?: Raw[] }>(
      `/shifts/${encodeURIComponent(String(shiftId))}/team`,
    );
    const members = (page?.items ?? []).flatMap((m): ShiftCrewMember[] => {
      const id = text(m.staffId);
      const name = text(m.name);
      return id && name ? [{ id, name, role: text(m.role), endsAt: text(m.endsAt) ?? null }] : [];
    });
    return { ok: true, members };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

export type ReportIssueResult = { ok: true } | { ok: false; error: string };

export async function reportIssueAction(
  attendanceId: string,
  message: string,
): Promise<ReportIssueResult> {
  const text = String(message ?? "")
    .trim()
    .slice(0, 2000);
  if (!text) return { ok: false, error: "Tell us what went wrong." };
  try {
    await commandCenter(`/attendance/${encodeURIComponent(String(attendanceId))}/issues`, {
      method: "POST",
      body: { message: text },
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
