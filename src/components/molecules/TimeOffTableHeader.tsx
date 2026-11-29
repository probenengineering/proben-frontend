// Time off requests column header (Figma "Header" 126:27326): slate-50, slate-200 bottom border,
// 16 × 12 padding, 16px gaps, Inter Medium 12/17 slate-500. Columns (shared with TimeOffRow):
// Leave type 170, Start date 130, End date 130, Duration 130, Submitted on 130, Status 120, then
// Actions (right-aligned). The table is a container: narrower tables drop Submitted on, then
// Duration; below 790px the rows stack (no header).
export const TIME_OFF_COLUMNS = {
  leave: "w-42.5 shrink-0",
  start: "w-32.5 shrink-0",
  end: "w-32.5 shrink-0",
  duration: "hidden w-32.5 shrink-0 @min-[940px]:flex",
  submitted: "hidden w-32.5 shrink-0 @min-[1080px]:flex",
  status: "w-30 shrink-0",
  actions: "flex min-w-px flex-1 justify-end",
};

const LABEL = "type-ui-12-17 font-medium text-slate-500";

export function TimeOffTableHeader() {
  const c = TIME_OFF_COLUMNS;
  return (
    <div className="hidden items-center gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 @min-[790px]:flex">
      <span className={`${c.leave} ${LABEL}`}>Leave type</span>
      <span className={`${c.start} ${LABEL}`}>Start date</span>
      <span className={`${c.end} ${LABEL}`}>End date</span>
      <span className={`${c.duration} ${LABEL}`}>Duration</span>
      <span className={`${c.submitted} ${LABEL}`}>Submitted on</span>
      <span className={`${c.status} ${LABEL}`}>Status</span>
      <span className={`${c.actions} ${LABEL}`}>Actions</span>
    </div>
  );
}
