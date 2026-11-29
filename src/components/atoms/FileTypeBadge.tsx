import { cn } from "@/lib/utils";

// File type icon (Figma "File / PDF" 126:28355, "File / DOCX" 126:28433): a 32 × 40 white page
// (grey-300 border, 6px radius) with the type on a coloured label at the bottom left (6px up):
// Inter Bold 8/11 white on danger-600 (PDF), file-doc blue (Word) or slate-500 (anything else),
// 3px radius, 4 × 1 padding.
export interface FileTypeBadgeProps {
  /** "PDF", "DOCX". */
  label: string;
  tone?: "pdf" | "doc" | "other";
  className?: string;
}

const TONES = { pdf: "bg-danger-600", doc: "bg-file-doc", other: "bg-slate-500" };

export function FileTypeBadge({ label, tone = "other", className }: FileTypeBadgeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-10 w-8 shrink-0 flex-col items-start justify-end overflow-clip rounded-[6px] border border-grey-300 bg-white pb-1.5",
        className,
      )}
    >
      <span
        className={cn("rounded-[3px] px-1 py-px type-ui-8-11 font-bold text-white", TONES[tone])}
      >
        {label}
      </span>
    </span>
  );
}
