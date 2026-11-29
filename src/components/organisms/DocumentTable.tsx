"use client";

import { DocumentRow, DocumentTableHeader } from "@/components/molecules";
import type { StaffDocument } from "@/lib/documents";

// My documents table (Figma "Documents table" 126:28337): white, slate-200 border, 12px radius;
// the column header, then one DocumentRow per document. It's a size container, so its columns
// follow the table's own width, not the window's.
export interface DocumentTableProps {
  documents: StaffDocument[];
  onDownload: (document: StaffDocument) => void;
}

export function DocumentTable({ documents, onDownload }: DocumentTableProps) {
  return (
    <div className="@container w-full overflow-clip rounded-[12px] border border-slate-200 bg-white">
      <DocumentTableHeader />
      <ul className="flex w-full flex-col">
        {documents.map((d) => (
          <DocumentRow key={d.id} document={d} onDownload={onDownload} />
        ))}
      </ul>
    </div>
  );
}
