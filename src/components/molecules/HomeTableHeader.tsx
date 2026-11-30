// My homes column header (Figma "Column header" 60:12885): slate-50, 16 × 10 padding, 16px gaps,
// Inter Medium 12/18 slate-500, a 40px gap over the home icons. Columns are shared with HomeRow.
// They follow the table's width (it's a container), not the window: from 600px the header,
// assignment and View details; from 920px the address; from 1060px the role.
export const HOME_TABLE_COLUMNS = {
  icon: "w-10 shrink-0",
  home: "min-w-0 flex-1 @min-[920px]:w-53.5 @min-[920px]:flex-none @min-[920px]:shrink-0",
  address: "hidden w-75 shrink-0 @min-[920px]:flex",
  assignment: "shrink-0 @min-[600px]:w-37.5",
  role: "hidden min-w-0 flex-1 @min-[1060px]:flex",
  action: "shrink-0 justify-end @min-[600px]:ml-auto @min-[600px]:w-27.5",
};

const HEADER = "type-ui-12 font-medium text-slate-500";

export function HomeTableHeader() {
  return (
    <div className="hidden items-center gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2.5 @min-[600px]:flex">
      <span className={HOME_TABLE_COLUMNS.icon} />
      <span className={`${HOME_TABLE_COLUMNS.home} ${HEADER}`}>Home</span>
      <span className={`${HOME_TABLE_COLUMNS.address} ${HEADER}`}>Address</span>
      <span className={`${HOME_TABLE_COLUMNS.assignment} ${HEADER}`}>Assignment</span>
      <span className={`${HOME_TABLE_COLUMNS.role} ${HEADER}`}>Role</span>
      <span className={HOME_TABLE_COLUMNS.action} />
    </div>
  );
}
