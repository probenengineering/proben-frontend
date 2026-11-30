"use server";

import { refresh } from "next/cache";

import { ApiError, errorMessage } from "@/lib/auth/api";
import {
  type ApiTimeOff,
  type LeaveType,
  type TimeOffRequest,
  toInstants,
  toTimeOffRequest,
} from "@/lib/time-off";

import { commandCenter, getTimezone } from "./api";

// Time off writes as the signed-in person: POST /time-off (request) and POST /time-off/{id}/cancel
// (withdraw a pending request). Days are sent as instants in the home's zone, with the leave type
// (a label from GET /leave-types), an optional reason, and supporting files already uploaded with
// purpose time_off_attachment and scanned clean. A cancel refreshes the list.

export type TimeOffResult =
  { ok: true; request: TimeOffRequest } | { ok: false; error: string; status: number };

export interface NewTimeOff {
  leaveType: LeaveType;
  /** "2026-12-28", inclusive. */
  start: string;
  end: string;
  reason: string;
  /** Clean files (purpose time_off_attachment). */
  attachmentIds?: string[];
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function failure(error: unknown): TimeOffResult {
  const status = error instanceof ApiError ? error.status : 500;
  const code = error instanceof ApiError ? error.code : "";
  return {
    ok: false,
    status,
    error:
      code === "ATTACHMENT_UNAVAILABLE"
        ? "Your document is still being checked. Try again in a moment."
        : status === 409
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
  const leaveType = String(input.leaveType ?? "")
    .trim()
    .slice(0, 100);
  if (!leaveType) return { ok: false, status: 400, error: "Choose a leave type." };
  const reason = String(input.reason ?? "")
    .trim()
    .slice(0, 1000);
  const attachmentIds = (Array.isArray(input.attachmentIds) ? input.attachmentIds : [])
    .map(String)
    .slice(0, 5);
  try {
    const tz = await getTimezone();
    const created = await commandCenter<ApiTimeOff>("/time-off", {
      method: "POST",
      body: {
        leaveType,
        ...toInstants(start, end, tz),
        ...(reason ? { reason } : {}),
        attachmentIds,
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
