"use client";

import { FilterSelect, type FilterSelectOption } from "./FilterSelect";
import { PillSearch } from "./PillSearch";

// Open shifts toolbar (Figma "Toolbar" 126:28871): the 300px search, the Filters pill (by home or
// role), the View pill (Open shifts / My requests, 126:29623) and "This week" (13/18 slate-500)
// on the right; 10px gaps. The View pill is left out until the API has pick-up requests (R60).
// Phones: the search takes the full width, the pills go under it.
export type OpenShiftsView = "open" | "requests";

export interface OpenShiftsToolbarProps {
  query: string;
  onQuery: (query: string) => void;
  filter: string;
  onFilter: (filter: string) => void;
  filters: FilterSelectOption<string>[];
  /** null = no View pill. */
  view: OpenShiftsView | null;
  onView: (view: OpenShiftsView) => void;
}

const VIEWS: FilterSelectOption<OpenShiftsView>[] = [
  { id: "open", label: "Open shifts" },
  { id: "requests", label: "My requests" },
];

export function OpenShiftsToolbar({
  query,
  onQuery,
  filter,
  onFilter,
  filters,
  view,
  onView,
}: OpenShiftsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <PillSearch
        size="lg"
        value={query}
        onChange={onQuery}
        placeholder="Search by home or location"
        className="w-full sm:w-75"
      />
      <FilterSelect
        label="Filter open shifts"
        variant="status"
        showDot={false}
        fieldLabel="Filters"
        value={filter}
        onChange={onFilter}
        options={filters}
        active={filter !== "none"}
      />
      {view && (
        <FilterSelect
          label="Show open shifts or your requests"
          variant="status"
          showDot={false}
          fieldLabel="View"
          value={view}
          onChange={onView}
          options={VIEWS}
        />
      )}
      <span className="flex-1" />
      <span className="type-ui-13 text-slate-500">This week</span>
    </div>
  );
}
