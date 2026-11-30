"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/atoms";
import {
  InlineStats,
  NoticeBanner,
  OpenShiftsToolbar,
  type OpenShiftsView,
} from "@/components/molecules";
import { useCancelPickupRequest } from "@/hooks/useCancelPickupRequest";
import { usePickUpShift } from "@/hooks/usePickUpShift";
import { openShiftView, requestView } from "@/lib/open-shift-drawer-view";
import { openShiftStats, requestRows, shiftRows } from "@/lib/open-shift-rows";
import { type BusyTime, type OpenShift, openShiftFilters } from "@/lib/open-shifts";
import type { PickupRequest } from "@/lib/pickup-requests";

import { CancelPickupRequestDialog } from "./CancelPickupRequestDialog";
import { OpenShiftDrawer } from "./OpenShiftDrawer";
import { OpenShiftResults } from "./OpenShiftResults";
import { PickUpShiftDialog } from "./PickUpShiftDialog";
import { ShiftGoneDialog } from "./ShiftGoneDialog";

// Open shifts body (Figma C1 126:28840 … C8 126:29676): the intro (14/20 slate-500), the counts,
// the toolbar, then the shifts (or your requests) and the note; 20px gaps. View (or the home, or
// ?shift=<id>) opens the drawer (C2, C5); Request shift asks first (C3) and sends a pick-up
// request for a manager to approve (C4), or opens the drawer when a check fails. A shift that went
// meanwhile shows C6. My requests (C7) lists your requests; a Pending shift opens its request.
export interface OpenShiftListProps {
  shifts: OpenShift[];
  /** Your shifts and approved time off, for the drawer's "No conflict" check. */
  busy: BusyTime[];
  /** Your pick-up requests; null when they couldn't load, which hides the View pill. */
  requests: PickupRequest[] | null;
  /** The list couldn't load. */
  error?: string;
  openId?: string;
}

type Opened = { kind: "shift" | "request"; id: string } | null;

const scheduleButton = (
  <Button variant="outline" size="pill-lg" render={<Link href="/schedule" />} nativeButton={false}>
    View my schedule
  </Button>
);

export function OpenShiftList({ shifts, busy, requests, error, openId }: OpenShiftListProps) {
  const [view, setView] = useState<OpenShiftsView>("open");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("none");
  const [open, setOpen] = useState<Opened>(openId ? { kind: "shift", id: openId } : null);
  const showRequests = () => {
    setView("requests");
    setFilter("none");
  };
  const pick = usePickUpShift(shifts, busy, () => setOpen(null), showRequests);
  const mine = useCancelPickupRequest(requests);

  // Follow ?shift= when it changes (a Home open shift card), without an effect.
  const [lastOpenId, setLastOpenId] = useState(openId);
  if (openId !== lastOpenId) {
    setLastOpenId(openId);
    setOpen(openId ? { kind: "shift", id: openId } : null);
  }

  const requestsView = view === "requests" && requests !== null;
  const clear = () => {
    setQuery("");
    setFilter("none");
  };
  const shift = open?.kind === "shift" ? pick.all.find((s) => s.id === open.id) : undefined;
  const request =
    open?.kind === "request"
      ? mine.requests.find((r) => r.id === open.id)
      : shift?.status === "requested"
        ? mine.requests.find((r) => r.shift.id === shift.id && r.status === "pending")
        : null;
  const drawer = request ? requestView(request) : shift ? openShiftView(shift, pick.booked) : null;

  return (
    <div className="flex min-h-full flex-col gap-5 px-5">
      <p className="type-ui-14 text-slate-500">
        {requestsView
          ? "Track your shift pickup requests."
          : "Browse available shifts and pick up shifts that fit your schedule."}
      </p>
      <InlineStats stats={openShiftStats(pick.all, requests && mine.requests)} />
      <OpenShiftsToolbar
        query={query}
        onQuery={setQuery}
        filter={filter}
        onFilter={setFilter}
        filters={openShiftFilters(requestsView ? mine.requests.map((r) => r.shift) : pick.all)}
        view={requests ? view : null}
        onView={(next) => {
          setView(next);
          setFilter("none");
        }}
      />
      {error && <NoticeBanner message={error} />}
      {requestsView ? (
        <OpenShiftResults
          total={mine.requests.length}
          rows={requestRows(mine.requests, {
            filter,
            query,
            onView: (r) => setOpen({ kind: "request", id: r.id }),
            onCancel: mine.setConfirming,
          })}
          onClear={clear}
          empty={{
            title: "No pickup requests yet",
            message: "Shifts you ask to pick up will show here.",
          }}
          note="Shift pickups need manager approval. A shift is only on your schedule once it’s approved."
        />
      ) : (
        <OpenShiftResults
          total={pick.all.length}
          rows={shiftRows(pick.all, {
            filter,
            query,
            booked: pick.booked,
            onView: (s) => setOpen({ kind: "shift", id: s.id }),
            onPickUp: pick.setConfirming,
          })}
          onClear={clear}
          empty={
            error
              ? null
              : {
                  title: "No open shifts available",
                  message: "There are no open shifts matching your availability and eligibility.",
                  action: scheduleButton,
                }
          }
          note="Shift pickups need manager approval. A shift is only on your schedule once it’s approved."
        />
      )}
      <OpenShiftDrawer
        view={drawer}
        onClose={() => setOpen(null)}
        onPickUp={pick.setConfirming}
        onCancelRequest={mine.setConfirming}
      />
      <PickUpShiftDialog
        shift={pick.confirming}
        pending={pick.pending}
        onOpenChange={(next) => !next && pick.setConfirming(null)}
        onConfirm={pick.pickUp}
      />
      <ShiftGoneDialog gone={pick.gone} onClose={pick.clearGone} />
      <CancelPickupRequestDialog
        request={mine.confirming}
        pending={mine.cancelling}
        onOpenChange={(next) => !next && mine.setConfirming(null)}
        onConfirm={mine.cancel}
      />
    </div>
  );
}
