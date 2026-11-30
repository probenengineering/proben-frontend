import type { Metadata } from "next";

import { DashboardHeader, TimeOffRequestForm } from "@/components/organisms";
import { FormPageTemplate } from "@/components/templates";
import { loadLeaveTypes, loadTimeOff } from "@/lib/time-off-data";

// Moving here from another page waits for this page, keeping the current page on screen (with the
// progress bar) instead of flashing a skeleton; the app layout covers a first visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Request time off | Proben",
};

// Request time off (Figma A2 126:27427, A3 126:27489). Your requests load too, to warn about
// overlapping dates. ?from=<id> (a declined request's "Request new dates") carries over its leave
// type and reason.
export default async function RequestTimeOffPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { from } = await searchParams;
  const [data, leaveTypes] = await Promise.all([loadTimeOff(), loadLeaveTypes()]);
  const source = typeof from === "string" ? data.requests.find((r) => r.id === from) : undefined;
  return (
    <FormPageTemplate header={<DashboardHeader title="Request time off" action={null} />}>
      <TimeOffRequestForm
        requests={data.requests}
        today={data.today}
        leaveTypes={leaveTypes}
        preset={source ? { leaveType: source.leaveType, reason: source.reason } : undefined}
      />
    </FormPageTemplate>
  );
}
