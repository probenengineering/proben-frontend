"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  createGroup,
  type GroupManagerSetup,
  searchStaff,
  type StaffCandidate,
  type StaffFilter,
} from "@/lib/messaging/groups";
import { showToast } from "@/lib/toast";

const SEARCH_DELAY_MS = 250;
const ALL = "all";
const MANAGERS = "managers";

/**
 * "Create a group" (Figma 137:36912 → 137:37589; managers 137:38905 → 137:39602): step 1 name +
 * description (+ managers' "Link to a group home", on by default), step 2 members (+ managers'
 * chips: All staff, their homes, Managers). Staff search runs as you type (results stay on screen
 * while the next ones load). Creating opens the new group; the dialog stays, busy, until it does.
 */
export function useCreateGroup(
  open: boolean,
  onDone: () => void,
  manager: GroupManagerSetup | null = null,
) {
  const router = useRouter();
  const [step, setStep] = useState<"details" | "members">("details");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [linkHome, setLinkHome] = useState(true);
  const [chip, setChip] = useState(ALL);
  const [picked, setPicked] = useState<StaffCandidate[]>([]);
  const [creating, startCreating] = useTransition();
  const filter: StaffFilter =
    chip === MANAGERS ? { roleIds: manager?.managerRoleIds } : chip === ALL ? {} : { homeId: chip };
  // Fresh state each time: the caller remounts the dialog (new key) when it opens.
  const search = useStaffSearch(open && step === "members", filter);

  const nameMissing = !name.trim();
  const toggle = (person: StaffCandidate) =>
    setPicked((current) =>
      current.some((p) => p.id === person.id)
        ? current.filter((p) => p.id !== person.id)
        : [...current, person],
    );
  const homeId = manager && linkHome ? manager.primaryHome?.id : undefined;

  const create = () => {
    if (nameMissing || picked.length === 0 || creating) return;
    startCreating(async () => {
      const result = await createGroup({
        name,
        description,
        memberIds: picked.map((p) => p.id),
        homeId,
      });
      if (!result.ok) return void showToast("error", result.error);
      router.push(`/messages/${encodeURIComponent(result.data.id)}`);
      onDone();
      const n = picked.length;
      showToast("notice", `Group created · ${n} ${n === 1 ? "member" : "members"} notified`);
    });
  };

  const chips = manager
    ? {
        options: [
          { id: ALL, label: "All staff" },
          ...manager.homes.map((h) => ({ id: h.id, label: h.name })),
          ...(manager.managerRoleIds.length ? [{ id: MANAGERS, label: "Managers" }] : []),
        ],
        value: chip,
        onChange: (id: string) => {
          setChip(id);
          search.markLoading();
        },
      }
    : undefined;

  return {
    step,
    next: () => (nameMissing ? setNameTouched(true) : setStep("members")),
    back: () => setStep("details"),
    name,
    setName,
    description,
    setDescription,
    nameError: nameTouched && nameMissing ? "Give your group a name to continue." : undefined,
    touchName: () => setNameTouched(true),
    nameMissing,
    linkHome,
    setLinkHome,
    chips,
    picked,
    toggle,
    search,
    create,
    creating,
  };
}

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
