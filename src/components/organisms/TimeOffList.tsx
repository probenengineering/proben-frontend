"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";

import { FilterSelect, InlineStats, NoticeBanner, TimeOffEmpty } from "@/components/molecules";
import { cancelTimeOffAction } from "@/lib/command-center/time-off-actions";
import type { TimeOffRequest, TimeOffStatus } from "@/lib/time-off";
import { showToast } from "@/lib/toast";

import { CancelTimeOffDialog } from "./CancelTimeOffDialog";
import { TimeOffDrawer } from "./TimeOffDrawer";
import { TimeOffTable } from "./TimeOffTable";

// Time off & shift changes body (Figma A1 126:27288, empty A8 126:28256): the intro (14/20
// slate-500), pending / approved / declined counts, Status and Sort pills with "5 requests" on the
// right, then the table or the empty state; 20px gaps. Live from GET /time-off; filtering,
// sorting and counts run here. View details (or the leave type, or ?request=<id>) opens the drawer
// (A5/A7); Cancel asks first (A6), shows the request as Cancelled straight away and withdraws it.
// The request just submitted (?added=<id>) is highlighted (A4).
export interface TimeOffListProps {
  requests: TimeOffRequest[];
  /** The list couldn't load. */
  error?: string;
  addedId?: string;
  openId?: string;
}

type StatusFilter = "all" | TimeOffStatus;
type Sort = "recent" | "oldest" | "start";

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "declined", label: "Declined" },
  { id: "cancelled", label: "Cancelled" },
];

const SORT_OPTIONS: { id: Sort; label: string }[] = [
  { id: "recent", label: "Most recent" },
  { id: "oldest", label: "Oldest first" },
  { id: "start", label: "Start date" },
];

const SORTERS: Record<Sort, (a: TimeOffRequest, b: TimeOffRequest) => number> = {
  recent: (a, b) => b.createdAt - a.createdAt,
  oldest: (a, b) => a.createdAt - b.createdAt,
  start: (a, b) => a.start.localeCompare(b.start),
};

export function TimeOffList({ requests, error, addedId, openId }: TimeOffListProps) {
  const router = useRouter();
  const [shown, markCancelled] = useOptimistic(requests, (list, id: string) =>
    list.map((r) => (r.id === id ? { ...r, status: "cancelled" as const } : r)),
  );
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [open, setOpen] = useState(openId ?? null);
  const [confirming, setConfirming] = useState<TimeOffRequest | null>(null);
  const [cancelling, startCancel] = useTransition();

  // Follow ?request= when it changes (the "View request" toast), without an effect.
  const [lastOpenId, setLastOpenId] = useState(openId);
  if (openId !== lastOpenId) {
    setLastOpenId(openId);
    setOpen(openId ?? null);
  }

  const count = (s: TimeOffStatus) => shown.filter((r) => r.status === s).length;
  const rows = shown.filter((r) => status === "all" || r.status === status).sort(SORTERS[sort]);

  const cancel = () => {
    const target = confirming;
    if (!target) return;
    startCancel(async () => {
      markCancelled(target.id);
      const result = await cancelTimeOffAction(target.id);
      setConfirming(null);
      showToast(result.ok ? "success" : "error", result.ok ? "Request cancelled." : result.error);
    });
  };

  return (
    <div className="flex min-h-full flex-col gap-5 px-5">
      <p className="type-ui-14 text-slate-500">Manage your time-off and shift-change requests.</p>
      <InlineStats
        stats={[
          { icon: "stat-in-progress-16", value: count("pending"), label: "pending" },
          { icon: "stat-completed-16", value: count("approved"), label: "approved" },
          { icon: "stat-overdue-16", value: count("declined"), label: "declined" },
        ]}
      />
      <div className="flex flex-wrap items-center gap-2.5">
        <FilterSelect
          label="Filter requests by status"
          variant="status"
          showDot={false}
          fieldLabel="Status"
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS}
          active={status !== "all"}
        />
        <FilterSelect
          label="Sort requests"
          variant="status"
          showDot={false}
          fieldLabel="Sort"
          value={sort}
          onChange={setSort}
          options={SORT_OPTIONS}
        />
        <span className="flex-1" />
        <span className="type-ui-13 text-slate-500">
          {rows.length} {rows.length === 1 ? "request" : "requests"}
        </span>
      </div>
      {error && <NoticeBanner message={error} />}
      {shown.length === 0 && !error ? (
        <TimeOffEmpty href="/time-off/new" />
      ) : (
        <TimeOffTable
          rows={rows}
          highlighted={addedId ?? null}
          narrowed={status !== "all"}
          onView={(r) => setOpen(r.id)}
          onCancel={setConfirming}
        />
      )}
      <TimeOffDrawer
        request={shown.find((r) => r.id === open) ?? null}
        onClose={() => setOpen(null)}
        onCancel={setConfirming}
        onRequestNewDates={(r) => router.push(`/time-off/new?from=${encodeURIComponent(r.id)}`)}
      />
      <CancelTimeOffDialog
        request={confirming}
        pending={cancelling}
        onOpenChange={(next) => !next && setConfirming(null)}
        onConfirm={cancel}
      />
    </div>
  );
}
