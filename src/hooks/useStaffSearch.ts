"use client";

import { useEffect, useState } from "react";

import { searchStaff, type StaffCandidate, type StaffFilter } from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

const SEARCH_DELAY_MS = 250;

/** Directory search for the member pickers (Create a group, New chat, Add members). */
export function useStaffSearch(active: boolean, filter: StaffFilter = {}) {
  const [query, setQueryState] = useState("");
  const [results, setResults] = useState<StaffCandidate[] | null>(null);
  // True until the first answer, and again from each change until its answer lands.
  const [loading, setLoading] = useState(true);
  const setQuery = (value: string) => {
    setQueryState(value);
    setLoading(true);
  };
  const key = JSON.stringify(filter);

  useEffect(() => {
    if (!active) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const result = await searchStaff(query, JSON.parse(key) as StaffFilter);
      if (stale) return;
      setLoading(false);
      if (result.ok) setResults(result.data);
      else showToast("error", result.error);
    }, SEARCH_DELAY_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [active, query, key]);

  return { query, setQuery, results, loading, markLoading: () => setLoading(true) };
}
