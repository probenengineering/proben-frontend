import { cn } from "@/lib/utils";

// Side column of label / value rows. "Request summary" beside Request time off (Figma "Side
// column" 126:27465): slate-200 left border, 28px left padding, 12px gaps; the title (Inter 15/21
// slate-500); rows (10px vertical padding, slate-200 dividers, 12px gap) with a 110px label
// (13/18 slate-500) and the value (Medium 14/20 slate-900); then a note (13/18 slate-500).
// My documents "Details" (126:28519): 320px, no border, 100px labels, no note. Phones: under the
// main column, with a top border (summary) or none (details).
export interface RequestSummaryProps {
  rows: { label: string; value: string }[];
  title?: string;
  note?: string;
  /** "sm" = 100px labels (Details); "md" = 110px (Request summary). */
  labelWidth?: "sm" | "md";
  /** The slate-200 line between it and the main column (Request summary). */
  divided?: boolean;
}

export function RequestSummary({
  rows,
  title = "Request summary",
  note,
  labelWidth = "md",
  divided = true,
}: RequestSummaryProps) {
  return (
    <aside
      className={cn(
        "flex w-full shrink-0 flex-col gap-3 lg:self-stretch lg:pl-7",
        divided ? "border-slate-200 max-lg:border-t max-lg:pt-5 lg:w-90 lg:border-l" : "lg:w-80",
      )}
    >
      <h2 className="type-ui-15-21 text-slate-500">{title}</h2>
      <dl className="flex flex-col">
        {rows.map((row) => (
          <div key={row.label} className="flex gap-3 border-b border-slate-200 py-2.5">
            <dt
              className={cn(
                "shrink-0 type-ui-13 text-slate-500",
                labelWidth === "sm" ? "w-25" : "w-27.5",
              )}
            >
              {row.label}
            </dt>
            <dd className="min-w-0 type-ui-14 font-medium text-slate-900">{row.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="type-ui-13 text-slate-500">{note}</p>}
    </aside>
  );
}
