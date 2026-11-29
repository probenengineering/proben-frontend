"use client";

import { SidebarNavGroup } from "./SidebarNavGroup";

// Sidebar "Staffer" group (Figma 126:27289), everyone's own work: My schedule, Time off & shift
// changes, Open shifts, My group homes, My tasks and My documents. Separate from Staff
// management (managing other people). Collapsed sidebar: the grid icon, linking to My schedule.
export interface StafferNavGroupProps {
  collapsed?: boolean;
}

const ITEMS = [
  { key: "schedule", label: "My schedule", href: "/schedule" },
  { key: "timeOff", label: "Time off & shift changes", href: "/time-off" },
  { key: "openShifts", label: "Open shifts", href: "/open-shifts" },
  { key: "homes", label: "My group homes", href: "/homes" },
  { key: "tasks", label: "My tasks", href: "/tasks" },
  { key: "documents", label: "My documents", href: "/documents" },
];

export function StafferNavGroup({ collapsed }: StafferNavGroupProps) {
  return (
    <SidebarNavGroup
      icon="grid"
      label="Staffer"
      items={ITEMS}
      paths={ITEMS.map((item) => item.href)}
      collapsed={collapsed}
    />
  );
}
