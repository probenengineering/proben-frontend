"use client";

import { useEffect, useState } from "react";

import { homeTeamAction, type ShiftTeammate } from "@/lib/command-center/home-actions";
import { type ShiftCrewMember, shiftTeamAction } from "@/lib/command-center/shift-actions";

/**
 * The View shift drawer's two teams, loaded on open: who's on this shift (`crew`, GET
 * /shifts/{id}/team, for Team on shift) and the home's team with their upcoming shifts (`team`,
 * GET /homes/{id}/team, for Swap with). Each is null while loading; a failed load is [].
 */
export function useShiftTeams(shiftId: string, homeId: string) {
  const [team, setTeam] = useState<ShiftTeammate[] | null>(null);
  const [teamFailed, setTeamFailed] = useState(false);
  const [crew, setCrew] = useState<ShiftCrewMember[] | null>(null);

  useEffect(() => {
    let live = true;
    homeTeamAction(homeId).then((result) => {
      if (!live) return;
      setTeam(result.ok ? result.members : []);
      setTeamFailed(!result.ok);
    });
    shiftTeamAction(shiftId).then((result) => {
      if (live) setCrew(result.ok ? result.members : []);
    });
    return () => {
      live = false;
    };
  }, [homeId, shiftId]);

  return { team, teamFailed, crew };
}
