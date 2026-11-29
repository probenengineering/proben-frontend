"use client";

import { SidebarNavGroup } from "./SidebarNavGroup";

// Sidebar "Staff management" group (Figma 103:18356): All staff, Roles & permissions, Home
// assignments and Staff tasks, listed only when the signed-in person may open them. Collapsed
// sidebar: just the icon, linking to the first of them.
export interface StaffNavGroupProps {
  collapsed?: boolean;
  /** Which sub-pages the signed-in person may open (lib/auth/access); the rest aren't listed. */
  show: { allStaff: boolean; roles: boolean; homes: boolean; tasks: boolean };
}

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);
const isRolePage = (path: string) => /^\/staff\/[^/]+\/role$/.test(path);
const isRolesPage = (path: string) => under(path, "/staff/roles") || isRolePage(path);
const isHomesPage = (path: string) => under(path, "/staff/homes");
const isTasksPage = (path: string) => under(path, "/staff/tasks");

const SUB_ITEMS = [
  {
    key: "allStaff",
    label: "All staff",
    href: "/staff",
    isCurrent: (path: string) =>
      under(path, "/staff") && !isRolesPage(path) && !isHomesPage(path) && !isTasksPage(path),
  },
  // Also current on a person's Assign role page (103:19418).
  { key: "roles", label: "Roles & permissions", href: "/staff/roles", isCurrent: isRolesPage },
  { key: "homes", label: "Home assignments", href: "/staff/homes", isCurrent: isHomesPage },
  { key: "tasks", label: "Staff tasks", href: "/staff/tasks", isCurrent: isTasksPage },
] as const;

export function StaffNavGroup({ collapsed, show }: StaffNavGroupProps) {
  return (
    <SidebarNavGroup
      icon="people"
      label="Staff management"
      items={SUB_ITEMS.filter((item) => show[item.key])}
      paths={["/staff"]}
      collapsed={collapsed}
    />
  );
}
