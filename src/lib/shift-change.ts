import type { ShiftTeammate } from "./command-center/home-actions";
import { dayKey, formatTime, startOfDay } from "./command-center/time";
import { dayLabel, type ShiftDetail } from "./shift-detail";

// Request a shift change helpers (View shift › Request change): the Swap with choices from the
// home's team (GET /homes/{id}/team upcomingShifts) and a new time as instants. Pure.

/** A teammate's shift you can swap with: "Daniel Reed · Fri, 26 Oct". */
export function swapChoices(team: ShiftTeammate[] | null, tz: string, ownShiftId: string) {
  const all = (team ?? [])
    .filter((m) => !m.isMe)
    .flatMap((m) =>
      m.upcomingShifts
        .filter((s) => s.id !== ownShiftId)
        .map((s) => ({
          id: s.id,
          label: `${m.name} · ${dayLabel(dayKey(s.startsAt, tz))}`,
          time: formatTime(s.startsAt, tz),
          first: m.name.split(" ")[0],
        })),
    );
  // Two shifts on the same day: tell them apart by the start time.
  return all.map((c) =>
    all.some((o) => o !== c && o.label === c.label) ? { ...c, label: `${c.label} · ${c.time}` } : c,
  );
}

/** "08:00" on the shift's start day in its zone → ISO; an end at or before the start is next day. */
export function changeTimeInstants(detail: ShiftDetail, start: string, end: string) {
  const day = dayKey(detail.startsAt, detail.timeZone);
  const at = (hhmm: string, plusDays = 0) => {
    const [h, m] = hhmm.split(":").map(Number);
    return startOfDay(day, detail.timeZone) + plusDays * 86_400_000 + (h * 60 + m) * 60_000;
  };
  const startsAt = at(start);
  const endsAt = end > start ? at(end) : at(end, 1);
  return { startsAt: new Date(startsAt).toISOString(), endsAt: new Date(endsAt).toISOString() };
}
