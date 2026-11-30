import { Suspense } from "react";

import { Icon, Input, Logo } from "@/components/atoms";
import { SidebarMenuItem, UserCard } from "@/components/molecules";
import { cn } from "@/lib/utils";

import { CurrentUserCard } from "./CurrentUserCard";
import { MessagesMenuItem } from "./MessagesMenuItem";
import { StaffNavSection } from "./StaffNavSection";
import { StafferNavGroup } from "./StafferNavGroup";

// Figma component "Sidebar": 272px with labels, or 82px icons-only when collapsed (chat open).
// The item for the current route is highlighted peach: Home for the dashboard, Messages for
// chats, Notifications for the inbox; Staffer and Staff management highlight their sub-pages.
// Inside the flat shell (Notifications frames) it turns white and shows a search field (not wired
// to anything yet), picked with CSS :has().
// Only the dashboard itself: its other tabs (Today's Schedule, My Tasks, My Homes) are also
// Staffer pages, highlighted there instead.
const HOME_PATHS = ["/"];

export interface AppSidebarProps {
  collapsed?: boolean;
}

export function AppSidebar({ collapsed }: AppSidebarProps) {
  const item = { collapsed };
  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col justify-between overflow-clip rounded-[12px] py-6 group-has-[[data-shell=flat]]/shell:bg-white",
        collapsed ? "w-20.5" : "w-68",
      )}
    >
      {/* The menu scrolls when it's taller than the window; Settings and you stay at the bottom. */}
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-3 overflow-y-auto">
        <div className="flex shrink-0 items-center px-6 py-2">
          <Logo variant={collapsed ? "compact" : "full"} />
        </div>
        <div className="flex flex-col gap-5">
          {!collapsed && (
            <div className="hidden px-4 group-has-[[data-shell=flat]]/shell:block">
              {/* Figma: 36px, grey-300 border, 6px radius, 20px icon, grey-400 placeholder. */}
              <Input
                aria-label="Search"
                placeholder="Search"
                iconLeft={<Icon name="search" />}
                frameClassName="h-9 gap-2 rounded-[6px] border-grey-300 px-3 py-2"
              />
            </div>
          )}
          <nav className="flex flex-col gap-3 px-2">
            <div className="flex flex-col gap-1">
              <SidebarMenuItem
                icon="home"
                label="Home"
                href="/"
                activePaths={HOME_PATHS}
                activeTone="peach"
                {...item}
              />
              <Suspense
                fallback={
                  <SidebarMenuItem
                    icon="messages"
                    label="Messages"
                    href="/messages"
                    activePaths={["/messages"]}
                    activeTone="peach"
                    {...item}
                  />
                }
              >
                <MessagesMenuItem {...item} />
              </Suspense>
              {/* Everyone's own work (Figma 126:27289); Staff management is for managing others. */}
              <StafferNavGroup {...item} />
              {/* Only for people with Staff management access (no placeholder: most staff don't). */}
              <Suspense fallback={null}>
                <StaffNavSection {...item} />
              </Suspense>
              <SidebarMenuItem
                icon="notification"
                label="Notifications"
                href="/notifications"
                activePaths={["/notifications"]}
                activeTone="peach"
                {...item}
              />
              <SidebarMenuItem icon="user" label="Profile" {...item} />
            </div>
            <div className="h-px w-full bg-grey-100" />
          </nav>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2.5">
        <div className="flex flex-col gap-3 px-2 pb-3">
          {!collapsed && (
            <p className="pr-4 pl-3 type-paragraph-sm font-medium text-grey-400">Settings</p>
          )}
          <div className="flex flex-col gap-1">
            <SidebarMenuItem icon="unlock" label="Help & privacy" {...item} />
            <SidebarMenuItem icon="setting-2" label="Settings" {...item} />
          </div>
        </div>
        <div className="py-2">
          {/* The signed-in person streams in; an empty card holds the space meanwhile. */}
          <Suspense fallback={<UserCard name="" signedIn={false} compact={collapsed} />}>
            <CurrentUserCard compact={collapsed} />
          </Suspense>
        </div>
      </div>
    </aside>
  );
}
