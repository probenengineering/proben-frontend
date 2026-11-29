// My documents column header (Figma "Header" 126:28338): slate-50, slate-200 bottom border,
// 16 × 12 padding, 16px gaps, Inter Medium 12/17 slate-500. Columns (shared with DocumentRow):
// Document 270, Category 120, File type 90, Date added 130, Updated 130, Status 130, then
// Actions (right-aligned). The table is a container: narrower tables drop Updated, then Date
// added, then File type; below 720px the rows stack (no header).
export const DOCUMENT_COLUMNS = {
  document: "w-67.5 shrink-0",
  category: "w-30 shrink-0",
  fileType: "hidden w-22.5 shrink-0 @min-[830px]:flex",
  added: "hidden w-32.5 shrink-0 @min-[980px]:flex",
  updated: "hidden w-32.5 shrink-0 @min-[1110px]:flex",
  status: "w-32.5 shrink-0",
  actions: "flex min-w-px flex-1 justify-end",
};

const LABEL = "type-ui-12-17 font-medium text-slate-500";

export function DocumentTableHeader() {
  const c = DOCUMENT_COLUMNS;
  return (
    <div className="hidden items-center gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 @min-[720px]:flex">
      <span className={`${c.document} ${LABEL}`}>Document</span>
      <span className={`${c.category} ${LABEL}`}>Category</span>
      <span className={`${c.fileType} ${LABEL}`}>File type</span>
      <span className={`${c.added} ${LABEL}`}>Date added</span>
      <span className={`${c.updated} ${LABEL}`}>Updated</span>
      <span className={`${c.status} ${LABEL}`}>Status</span>
      <span className={`${c.actions} ${LABEL}`}>Actions</span>
    </div>
  );
}
