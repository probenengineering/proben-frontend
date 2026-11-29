import { Button, FileTypeBadge } from "@/components/atoms";

// My documents with nothing to show (Figma "State" 126:28797 no results, 126:28834 empty):
// slate-50, 16px radius, centred, 12px gaps; a PDF file badge, the title (Semi Bold 18/26
// slate-900), the message (14/20 slate-500) and, for no results, an outline Clear search pill.
// It fills the rest of the page.
export interface DocumentsEmptyProps {
  title: string;
  message: string;
  onClear?: () => void;
}

export function DocumentsEmpty({ title, message, onClear }: DocumentsEmptyProps) {
  return (
    <div className="flex min-h-80 flex-1 animate-in flex-col items-center justify-center gap-3 rounded-[16px] bg-slate-50 px-6 py-10 text-center duration-200 fade-in-0 motion-reduce:animate-none">
      <FileTypeBadge label="PDF" tone="pdf" />
      <p className="type-ui-18-26 font-semibold text-slate-900">{title}</p>
      <p className="type-ui-14 text-slate-500">{message}</p>
      {onClear && (
        <Button variant="outline" size="pill-lg" onClick={onClear}>
          Clear search
        </Button>
      )}
    </div>
  );
}
