import type { Metadata } from "next";

import { DashboardHeader, OpenShiftList } from "@/components/organisms";
import { TasksTemplate } from "@/components/templates";
import { loadOpenShifts } from "@/lib/open-shifts-data";

// Moving here from another page waits for this page, keeping the current page on screen (with the
// progress bar) instead of flashing a skeleton; the app layout covers a first visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Open shifts | Proben",
};

const param = (value: string | string[] | undefined) =>
  typeof value === "string" && value ? value : undefined;

// Staffer › Open shifts (Figma C1 126:28840, C2–C4), live from GET /shifts/open for the next 7
// days. ?shift=<id> opens that shift's drawer (Home's open shift cards link here).
export default async function OpenShiftsPage({
  searchParams,
}: {
  searchParams: Promise<{ shift?: string | string[] }>;
}) {
  const { shift } = await searchParams;
  const data = await loadOpenShifts();
  return (
    <TasksTemplate header={<DashboardHeader title="Open shifts" action={null} />} fill>
      <OpenShiftList
        shifts={data.shifts}
        busy={data.busy}
        requests={data.requests}
        error={data.error}
        openId={param(shift)}
      />
    </TasksTemplate>
  );
}
