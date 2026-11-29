import type { Metadata } from "next";

import { DashboardHeader, RequestTimeOffButton, TimeOffList } from "@/components/organisms";
import { TasksTemplate } from "@/components/templates";
import { loadTimeOff } from "@/lib/time-off-data";

// Moving here from another page waits for this page, keeping the current page on screen (with the
// progress bar) instead of flashing a skeleton; the app layout covers a first visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Time off & shift changes | Proben",
};

const param = (value: string | string[] | undefined) =>
  typeof value === "string" && value ? value : undefined;

// Staffer › Time off & shift changes (Figma A1 126:27288, A4–A8), live from GET /time-off.
// ?request=<id> opens that request's drawer; ?added=<id> highlights the request just submitted.
export default async function TimeOffPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string | string[]; request?: string | string[] }>;
}) {
  const { added, request } = await searchParams;
  const data = await loadTimeOff();
  return (
    <TasksTemplate
      header={
        <DashboardHeader title="Time off & shift changes" action={<RequestTimeOffButton />} />
      }
      fill
    >
      <TimeOffList
        requests={data.requests}
        error={data.error}
        addedId={param(added)}
        openId={param(request)}
      />
    </TasksTemplate>
  );
}
