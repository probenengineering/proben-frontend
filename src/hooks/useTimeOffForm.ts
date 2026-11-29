"use client";

import { useState } from "react";

import { requestTimeOffAction } from "@/lib/command-center/time-off-actions";
import {
  daysLabel,
  LEAVE_TYPES,
  type LeaveType,
  longDate,
  overlapping,
  type TimeOffRequest,
  workingDays,
} from "@/lib/time-off";

// Request time off form state (Figma A2 126:27427, errors A3 126:27489). Leave type and both dates
// are required (shown after the first Submit). Dates that can't work show straight away: a start
// in the past, an end before the start, or days that overlap a pending or approved request (the
// API refuses those). The summary follows the fields.
export interface TimeOffFormSetup {
  /** Your requests, to spot overlaps. */
  requests: TimeOffRequest[];
  /** "2026-11-29" in the home's zone. */
  today: string;
  /** Leave type and reason carried over from a declined request ("Request new dates"). */
  preset?: { leaveType: LeaveType | null; reason: string };
}

type Field = "leaveType" | "start" | "end";

export function useTimeOffForm({ requests, today, preset }: TimeOffFormSetup) {
  const [leaveType, setLeaveType] = useState<string[]>(preset?.leaveType ? [preset.leaveType] : []);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState(preset?.reason ?? "");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);

  const type = LEAVE_TYPES.find((t) => t === leaveType[0]) ?? null;
  const validRange = !!start && !!end && end >= start;
  const errors = new Map<Field, string>();
  if (attempted && !type) errors.set("leaveType", "Choose a leave type.");
  if (start && start < today) errors.set("start", "Start date can’t be in the past.");
  else if (attempted && !start) errors.set("start", "Choose a start date.");
  if (start && end && end < start) errors.set("end", "End date can’t be before the start date.");
  else if (attempted && !end) errors.set("end", "Choose an end date.");

  const overlap = validRange ? overlapping(requests, start, end) : undefined;
  const days = validRange ? workingDays(start, end) : null;

  const summary = [
    { label: "Leave type", value: type ?? "—" },
    { label: "Start date", value: start ? longDate(start) : "—" },
    { label: "End date", value: validRange ? longDate(end) : "—" },
    { label: "Working days", value: days === null ? "—" : daysLabel(days, "day") },
    { label: "Document", value: "None" },
  ];

  /** Sends the request; resolves to the new request, or an error message to show. */
  const submit = async (): Promise<{ request?: TimeOffRequest; error?: string }> => {
    setAttempted(true);
    if (busy) return {};
    if (!type || !start || !end || errors.size > 0) return {};
    if (overlap) return { error: "These dates overlap another request. Choose different dates." };
    setBusy(true);
    const result = await requestTimeOffAction({ leaveType: type, start, end, reason });
    // On success the button keeps "Submitting…" until the list opens.
    if (!result.ok) {
      setBusy(false);
      return { error: result.error };
    }
    return { request: result.request };
  };

  return {
    leaveType,
    setLeaveType,
    start,
    setStart,
    end,
    setEnd,
    reason,
    setReason,
    type,
    errors,
    overlap,
    summary,
    busy,
    submit,
  };
}

export type TimeOffForm = ReturnType<typeof useTimeOffForm>;
