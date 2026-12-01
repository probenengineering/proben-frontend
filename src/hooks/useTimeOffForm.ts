"use client";

import { useState } from "react";

import { requestTimeOffAction } from "@/lib/command-center/time-off-actions";
import { uploadCleanFile } from "@/lib/staff-api/upload-reference";
import {
  daysLabel,
  type LeaveType,
  longDate,
  overlapping,
  type TimeOffRequest,
  workingDays,
} from "@/lib/time-off";

// Request time off form state (Figma A2 126:27427, errors A3 126:27489). Leave type and both dates
// are required (shown after the first Submit). Dates that can't work show straight away: a start
// in the past, an end before the start, or days that overlap a pending or approved request (the
// API refuses those). The summary follows the fields. An attached document is uploaded on Submit
// (purpose time_off_attachment) and sent once its scan is clean.
export interface TimeOffFormSetup {
  /** Your requests, to spot overlaps. */
  requests: TimeOffRequest[];
  /** "2026-11-29" in the home's zone. */
  today: string;
  /** The organisation's leave types (GET /leave-types). */
  leaveTypes: string[];
  /** Leave type and reason carried over from a declined request ("Request new dates"). */
  preset?: { leaveType: LeaveType | null; reason: string };
}

type Field = "leaveType" | "start" | "end";

/** A whole "2027-01-11"; anything else (e.g. a 5-digit year while typing) counts as no date. */
const asDay = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "");

export function useTimeOffForm({ requests, today, leaveTypes, preset }: TimeOffFormSetup) {
  const [leaveType, setLeaveType] = useState<string[]>(preset?.leaveType ? [preset.leaveType] : []);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState(preset?.reason ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);

  const type = leaveTypes.find((t) => t === leaveType[0]) ?? null;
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
    { label: "Document", value: files[0]?.name ?? "None" },
  ];

  /** Sends the request; resolves to the new request, or an error message to show. */
  const submit = async (): Promise<{ request?: TimeOffRequest; error?: string }> => {
    setAttempted(true);
    if (busy) return {};
    if (!type || !start || !end || errors.size > 0) return {};
    if (overlap) return { error: "These dates overlap another request. Choose different dates." };
    setBusy(true);
    let attachmentIds: string[];
    try {
      attachmentIds = await Promise.all(
        files.map((f) => uploadCleanFile(f, "time_off_attachment")),
      );
    } catch (error) {
      setBusy(false);
      return {
        error: error instanceof Error ? error.message : "We couldn't upload your document.",
      };
    }
    const result = await requestTimeOffAction({
      leaveType: type,
      start,
      end,
      reason,
      attachmentIds,
    });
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
    setStart: (value: string) => setStart(asDay(value)),
    end,
    setEnd: (value: string) => setEnd(asDay(value)),
    reason,
    setReason,
    files,
    /** One document: a new pick replaces the old one. */
    setFiles: (next: File[]) => setFiles(next.slice(-1)),
    type,
    errors,
    overlap,
    summary,
    busy,
    submit,
  };
}

export type TimeOffForm = ReturnType<typeof useTimeOffForm>;
