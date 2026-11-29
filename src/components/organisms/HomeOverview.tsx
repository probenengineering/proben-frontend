import { getDashboardOverview } from "@/lib/dashboard";

import { HomeOverviewBoard } from "./HomeOverviewBoard";

// Home "Overview" main column (v2, Figma 60:9785): My time, then Today's schedule, whose shifts
// open the View shift drawer (126:26560). Open Shifts moved to the right column (HomeAside).
// Reads the session, so render it inside <Suspense>.
export async function HomeOverview() {
  const { shift, attendance, nextShift, schedule, shiftDetails, openShiftsAvailable } =
    await getDashboardOverview();
  return (
    <HomeOverviewBoard
      shift={shift}
      attendance={attendance}
      openShiftsAvailable={openShiftsAvailable}
      nextShift={nextShift}
      schedule={schedule}
      shiftDetails={shiftDetails}
    />
  );
}
