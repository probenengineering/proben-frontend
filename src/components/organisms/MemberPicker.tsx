"use client";

import { Icon, Input, Skeleton } from "@/components/atoms";
import {
  FilterChips,
  type FilterChipsProps,
  MemberChip,
  MemberPickRow,
} from "@/components/molecules";
import type { StaffCandidate } from "@/lib/messaging/groups";
import { cn } from "@/lib/utils";

// Create a group, step 2 body (Figma 137:37589; no matches 137:37927): search (black-10 border,
// 12px radius, 14 × 12 padding, 24px search icon, 8px gap, 14/17), picked people as chips (8px
// gaps, wrapping), then "Suggested" (Medium 12 black-60) over the rows (2px apart; scrolls past
// ~6). No match: "No staff match “…”" (Medium 14 ink) over the hint (12 black-60), centred, 24px
// padding. `single` (New chat, 137:40972): no chips and no "Suggested"; one row ticked at a time.
export interface MemberPickerProps {
  query: string;
  onQueryChange: (value: string) => void;
  /** null until the first search returns. */
  results: StaffCandidate[] | null;
  loading?: boolean;
  picked?: StaffCandidate[];
  onToggle: (person: StaffCandidate) => void;
  single?: boolean;
  disabled?: boolean;
  /** Managers (137:39609): "All staff", their homes, "Managers", under the search. */
  filters?: Omit<FilterChipsProps, "label">;
  /** Under "No staff match": managers get "…invite them from Staff management." (137:39635). */
  emptyHint?: string;
}

export function MemberPicker({
  query,
  onQueryChange,
  results,
  loading,
  picked = [],
  onToggle,
  single,
  disabled,
  filters,
  emptyHint = "Check the spelling, or ask your manager to add them.",
}: MemberPickerProps) {
  const pickedIds = new Set(picked.map((p) => p.id));
  const q = query.trim();
  const empty = results !== null && results.length === 0 && !loading;

  return (
    <>
      <Input
        type="search"
        aria-label="Search staff"
        placeholder="Search staff by name or home"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        autoFocus
        iconLeft={<Icon name="search-normal-24" size={24} />}
        frameClassName="h-auto gap-2 rounded-[12px] border-black-10 px-3.5 py-3 type-ui-14-17 hover:border-black-10 focus-within:border-green-cta"
        className="text-ink placeholder:text-black-40 [&::-webkit-search-cancel-button]:hidden"
      />
      {filters && filters.options.length > 1 && <FilterChips label="Filter staff" {...filters} />}
      {!single && picked.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {picked.map((person) => (
            <MemberChip
              key={person.id}
              name={person.name}
              label={person.firstName}
              onRemove={() => onToggle(person)}
            />
          ))}
        </div>
      )}
      {empty ? (
        <div className="flex flex-col items-center gap-1.5 p-6 text-center">
          <p className="type-ui-14-17 font-medium text-ink">
            {q ? `No staff match “${q}”` : "No staff to add yet"}
          </p>
          <p className="type-ui-12-15 text-black-60">{emptyHint}</p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-col gap-0.5" aria-busy={loading || results === null}>
          {!q && !single && <p className="type-ui-12-15 font-medium text-black-60">Suggested</p>}
          {/* Dims while the next results load (after 150ms, so quick answers don't flicker). */}
          <div
            className={cn(
              "-mx-1 flex max-h-87 flex-col gap-0.5 overflow-y-auto px-1 transition-opacity duration-200 motion-reduce:transition-none",
              loading && results !== null && "opacity-60 delay-150",
            )}
          >
            {results === null &&
              // First load: rows the same size as people, so nothing jumps when they arrive.
              [0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <Skeleton className="size-10 shrink-0 rounded-full" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </div>
              ))}
            {(results ?? []).map((person) => (
              <MemberPickRow
                key={person.id}
                name={person.name}
                detail={person.detail}
                picked={pickedIds.has(person.id)}
                disabled={disabled}
                onToggle={() => onToggle(person)}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
