"use client";

import { TimeOffRow, TimeOffTableHeader } from "@/components/molecules";
import type { TimeOffRequest } from "@/lib/time-off";

// Time-off requests table (Figma "Requests table" 126:27325): white, slate-200 border, 12px
// radius; the column header, then one TimeOffRow per request. It's a size container, so its
// columns follow the table's own width (sidebar open or not), not the window's.
export interface TimeOffTableProps {
  rows: TimeOffRequest[];
  highlighted: string | null;
  /** A filter is on (empty message wording). */
  narrowed: boolean;
  onView: (request: TimeOffRequest) => void;
  onCancel: (request: TimeOffRequest) => void;
}

export function TimeOffTable({ rows, highlighted, narrowed, onView, onCancel }: TimeOffTableProps) {
  return (
    <div className="@container w-full overflow-clip rounded-[12px] border border-slate-200 bg-white">
      <TimeOffTableHeader />
      <ul className="flex w-full flex-col">
        {rows.map((request) => (
          <TimeOffRow
            key={request.id}
            request={request}
            highlighted={request.id === highlighted}
            onView={onView}
            onCancel={onCancel}
          />
        ))}
        {rows.length === 0 && (
          <li className="px-4 py-6 text-center type-ui-13 text-slate-500">
            {narrowed ? "No requests match this filter." : "No requests yet."}
          </li>
        )}
      </ul>
    </div>
  );
}
