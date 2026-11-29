import { Icon } from "@/components/atoms";
import type { EligibilityCheck } from "@/lib/open-shifts";
import { cn } from "@/lib/utils";

// "Eligibility" in the open shift drawer (Figma 126:29077, not met 126:29458): the title (Semi
// Bold 14/20 slate-900), then one line per check, 10px apart: an 18px green tick and the check
// (14/20 grey-700), 10px gap. A check that isn't met: an 18px red warning triangle and
// danger-600 text.
export interface EligibilityListProps {
  checks: EligibilityCheck[];
}

export function EligibilityList({ checks }: EligibilityListProps) {
  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="type-ui-14 font-semibold text-slate-900">Eligibility</h3>
      <ul className="flex flex-col gap-2.5">
        {checks.map((c) => (
          <li
            key={c.label}
            className={cn(
              "flex items-start gap-2.5 type-ui-14",
              c.ok ? "text-grey-700" : "text-danger-600",
            )}
          >
            {/* On the first line's centre (18px icon, 20px lines) when a check wraps. */}
            <span className="mt-px flex shrink-0">
              <Icon name={c.ok ? "tick-circle-green-18" : "warning-red-18"} size={18} />
            </span>
            <span className="sr-only">{c.ok ? "Met:" : "Not met:"}</span>
            <span className="min-w-0">{c.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
