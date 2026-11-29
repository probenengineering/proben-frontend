"use client";

import { Button, Icon } from "@/components/atoms";
import {
  OpenShiftRow,
  type OpenShiftRowProps,
  OpenShiftsEmpty,
  type OpenShiftsEmptyProps,
} from "@/components/molecules";

// The Open shifts list area (Figma "Shift list" 126:28879 and "Approval note" 126:28943; empty C8
// 126:29707): the rows, then the note (16px grey info icon, 13/18 slate-500, 8px gap) 20px
// under them. Nothing at all: the empty state. Nothing matching the search or filter (no frame):
// "No matching shifts" with Clear search.
export interface OpenShiftResultsProps {
  /** Shifts (or requests) before searching and filtering. */
  total: number;
  rows: (OpenShiftRowProps & { key: string })[];
  /** Shown when `total` is 0; null = nothing (e.g. the list failed to load). */
  empty: OpenShiftsEmptyProps | null;
  onClear: () => void;
  note: string;
}

export function OpenShiftResults({ total, rows, empty, onClear, note }: OpenShiftResultsProps) {
  if (total === 0) return empty && <OpenShiftsEmpty {...empty} />;
  if (rows.length === 0) {
    return (
      <OpenShiftsEmpty
        title="No matching shifts"
        message="Try a different home, place or filter."
        action={
          <Button variant="outline" size="pill-lg" onClick={onClear}>
            Clear search
          </Button>
        }
      />
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <ul className="@container flex w-full flex-col">
        {rows.map(({ key, ...row }) => (
          <OpenShiftRow key={key} {...row} />
        ))}
      </ul>
      <p className="flex items-center gap-2 type-ui-13 text-slate-500">
        <Icon name="info-grey-16" size={16} />
        {note}
      </p>
    </div>
  );
}
