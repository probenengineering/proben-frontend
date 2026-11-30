// Staff tasks column header (Figma "Task Table Header" 103:18249): slate-50, slate-200 bottom
// border, 16 × 12 padding, 16px gaps, Inter Medium 12/17 slate-500. Columns are shared with
// StaffTaskRow. They follow the table's width (a container), not the window. Narrow: task and
// status, with who and when under the title (no header); assignee from 540px; header and due
// date from 780px; priority from 950px; home from 1110px.
export const STAFF_TASK_COLUMNS = {
  task: "min-w-0 flex-1 @min-[950px]:w-65 @min-[950px]:flex-none @min-[950px]:shrink-0",
  assignee: "hidden w-45 shrink-0 @min-[540px]:flex",
  home: "hidden w-37.5 shrink-0 @min-[1110px]:flex",
  priority: "hidden w-22.5 shrink-0 @min-[950px]:flex",
  due: "hidden w-32.5 shrink-0 @min-[780px]:flex",
  status: "flex shrink-0 @min-[780px]:w-32.5",
  actions: "flex shrink-0 justify-end @min-[950px]:min-w-px @min-[950px]:flex-1",
};

const LABEL = "type-ui-12-17 font-medium text-slate-500";

export function StaffTaskTableHeader() {
  const c = STAFF_TASK_COLUMNS;
  return (
    <div className="hidden items-center gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 @min-[780px]:flex">
      <span className={`${c.task} ${LABEL}`}>Task</span>
      <span className={`${c.assignee} ${LABEL}`}>Assigned to</span>
      <span className={`${c.home} ${LABEL}`}>Home</span>
      <span className={`${c.priority} ${LABEL}`}>Priority</span>
      <span className={`${c.due} ${LABEL}`}>Due date</span>
      <span className={`${c.status} ${LABEL}`}>Status</span>
      <span className={`${c.actions} ${LABEL}`}>Actions</span>
    </div>
  );
}
