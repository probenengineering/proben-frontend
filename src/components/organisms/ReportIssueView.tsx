"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/atoms";
import { DrawerBackHeader, DrawerNote, FormTextAreaField } from "@/components/molecules";
import { reportIssueAction } from "@/lib/command-center/shift-actions";
import type { ShiftDetail } from "@/lib/shift-detail";
import { showToast } from "@/lib/toast";

// Report an issue with a completed shift (View shift 10.3 › Report an issue). No Figma frame: it
// follows Request a shift change (10.4 126:27044): "‹ Back to shift" with the ✕, the title
// (Semi Bold 20/28), the shift line (14/20 slate-500), What went wrong, the grey note; 18px gaps;
// footer Cancel + Send report. Sends POST /attendance/{id}/issues.
export interface ReportIssueViewProps {
  detail: ShiftDetail;
  attendanceId: string;
  onBack: () => void;
  onClose: () => void;
  onSent: () => void;
}

export function ReportIssueView({
  detail,
  attendanceId,
  onBack,
  onClose,
  onSent,
}: ReportIssueViewProps) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, startSend] = useTransition();

  const send = () => {
    if (!message.trim()) return setError("Tell us what went wrong.");
    startSend(async () => {
      const result = await reportIssueAction(attendanceId, message);
      if (!result.ok) return void showToast("error", result.error);
      onSent();
    });
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-4.5 overflow-y-auto px-7 py-6">
        <DrawerBackHeader onBack={onBack} onClose={onClose} />
        <h2 className="type-ui-20 font-semibold text-slate-900">Report an issue</h2>
        <p className="type-ui-14 text-slate-500">{detail.summary}</p>
        <FormTextAreaField
          label="What went wrong?"
          value={message}
          onChange={(v) => {
            setMessage(v);
            setError(null);
          }}
          placeholder="For example, my clock-out time is wrong"
          error={error}
        />
        <DrawerNote tone="neutral">Your manager sees this with your attendance record.</DrawerNote>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-7 pt-4 pb-5">
        <Button variant="outline" size="pill-lg" className="min-w-0 flex-1" onClick={onBack}>
          Cancel
        </Button>
        <Button
          variant="green"
          size="pill-lg"
          className="min-w-0 flex-1"
          disabled={sending}
          onClick={send}
        >
          {sending ? "Sending…" : "Send report"}
        </Button>
      </div>
    </>
  );
}
