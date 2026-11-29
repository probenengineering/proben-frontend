import { InitialsAvatar } from "@/components/atoms";
import { cn } from "@/lib/utils";

// Person on the Home team card (Figma "Member / …" 60:13912): 32px round avatar with initials
// (Inter Semi Bold 12/16) in the person's tint (lib/avatar-tint), then the
// name (Inter Medium 14/20 slate-900) over the role (12/18 slate-500). 10px gap.
// `tight`: the View shift drawer's Team on shift (126:26591) sets the role line in 12/17.
export interface TeamMemberProps {
  name: string;
  role?: string;
  /** 12/17 role line ("Home manager · until 5:00 PM"). */
  tight?: boolean;
}

export function TeamMember({ name, role, tight }: TeamMemberProps) {
  return (
    <li className="flex items-center gap-2.5">
      <InitialsAvatar name={name} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate type-ui-14 font-medium text-slate-900">{name}</span>
        {role && (
          <span className={cn("truncate text-slate-500", tight ? "type-ui-12-17" : "type-ui-12")}>
            {role}
          </span>
        )}
      </span>
    </li>
  );
}
