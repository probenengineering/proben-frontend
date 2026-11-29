"use server";

import { refresh } from "next/cache";

import { ApiError, errorMessage } from "@/lib/auth/api";
import {
  type ApiTimeOff,
  encodeReason,
  LEAVE_TYPES,
  type LeaveType,
  type TimeOffRequest,
  toInstants,
  toTimeOffRequest,
} from "@/lib/time-off";

import { commandCenter, getTimezone } from "./api";

// Time off writes as the signed-in person: POST /time-off (request) and POST /time-off/{id}/cancel
// (withdraw a pending request). Days are sent as instants in the home's zone; the leave type goes
// at the start of the reason until the API has a field for it. A cancel refreshes the list.

export type TimeOffResult =
  { ok: true; request: TimeOffRequest } | { ok: false; error: string; status: number };

export interface NewTimeOff {
  leaveType: LeaveType;
  /** "2026-12-28", inclusive. */
  start: string;
  end: string;
  reason: string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function failure(error: unknown): TimeOffResult {
  const status = error instanceof ApiError ? error.status : 500;
  return {
    ok: false,
    status,
    error:
      status === 409
        ? "These dates overlap another time-off request. Choose different dates."
        : errorMessage(error),
  };
}

export async function requestTimeOffAction(input: NewTimeOff): Promise<TimeOffResult> {
  const start = String(input.start);
  const end = String(input.end);
  if (!DAY.test(start) || !DAY.test(end) || end < start) {
    return { ok: false, status: 400, error: "Choose a start date and an end date on or after it." };
  }
  const type = LEAVE_TYPES.includes(input.leaveType) ? input.leaveType : LEAVE_TYPES[0];
  try {
    const tz = await getTimezone();
    const created = await commandCenter<ApiTimeOff>("/time-off", {
      method: "POST",
      body: {
        ...toInstants(start, end, tz),
        reason: encodeReason(type, String(input.reason ?? "").slice(0, 1000)),
      },
    });
    return { ok: true, request: toTimeOffRequest(created, tz) };
  } catch (error) {
    return failure(error);
  }
}

export async function cancelTimeOffAction(id: string): Promise<TimeOffResult> {
  try {
    const tz = await getTimezone();
    const cancelled = await commandCenter<ApiTimeOff>(
      `/time-off/${encodeURIComponent(String(id))}/cancel`,
      { method: "POST" },
    );
    refresh();
    return { ok: true, request: toTimeOffRequest(cancelled, tz) };
  } catch (error) {
    const result = failure(error);
    if (!result.ok && result.status === 409) {
      return { ...result, error: "This request was already reviewed or cancelled." };
    }
    return result;
  }
}
