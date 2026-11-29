"use client";

import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import { Icon, type IconName } from "@/components/atoms";
import { SidebarMenuItem, SidebarSubMenuItem } from "@/components/molecules";
import { cn } from "@/lib/utils";

// A sidebar group that opens into sub-items (Figma "Sidebar / menu item" with a chevron, e.g.
// Staff management 103:18356, Staffer 126:27289): the item, and below it (8px padding, 2px gaps)
// its sub-items. The open group's label is Inter Medium grey-900; the current page's sub-item is
// peach. It starts open on its own pages and the chevron toggles it. Collapsed sidebar: just the
// icon, linking to the first sub-item.
export interface SidebarNavGroupItem {
  key: string;
  label: string;
  href: string;
  /** Overrides "current" matching (default: the href or a page below it). */
  isCurrent?: (pathname: string) => boolean;
}

export interface SidebarNavGroupProps {
  icon: IconName;
  label: string;
  items: SidebarNavGroupItem[];
  /** Routes that belong to the group: it starts open there and its label is bold. */
  paths: string[];
  collapsed?: boolean;
}

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

// The URL read sits in <Suspense> (see SidebarMenuItem); the fallback is the closed group.
export function SidebarNavGroup(props: SidebarNavGroupProps) {
  return (
    <Suspense fallback={<GroupView {...props} inGroup={false} />}>
      <RouteAwareGroup {...props} />
    </Suspense>
  );
}

function RouteAwareGroup(props: SidebarNavGroupProps) {
  const pathname = usePathname();
  return <GroupView {...props} inGroup={props.paths.some((p) => under(pathname, p))} />;
}

function GroupView({
  icon,
  label,
  items,
  paths,
  collapsed,
  inGroup,
}: SidebarNavGroupProps & { inGroup: boolean }) {
  const [open, setOpen] = useState(inGroup);
  // Arriving on one of the group's pages from elsewhere opens it (it stays as you leave it).
  const [wasIn, setWasIn] = useState(inGroup);
  if (inGroup !== wasIn) {
    setWasIn(inGroup);
    if (inGroup) setOpen(true);
  }
  if (items.length === 0) return null;

  if (collapsed) {
    return (
      <SidebarMenuItem
        icon={icon}
        label={label}
        href={items[0].href}
        activePaths={paths}
        activeTone="peach"
        collapsed
      />
    );
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-1 rounded-[4px] px-4 py-3 text-left transition-colors duration-150 hover:bg-white-500"
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <Icon name={icon} />
          <span
            className={cn(
              "type-paragraph-sm",
              open || inGroup ? "font-medium text-grey-900" : "text-grey-700",
            )}
          >
            {label}
          </span>
        </span>
        <Icon name={open ? "chevron-up" : "chevron-down"} />
      </button>
      {open && (
        <div className="flex animate-in flex-col gap-0.5 py-2 duration-150 fade-in-0 slide-in-from-top-1 motion-reduce:animate-none">
          {items.map(({ key, ...item }) => (
            <SidebarSubMenuItem key={key} {...item} />
          ))}
        </div>
      )}
    </div>
  );
}
