"use client";

import Link from "next/link";

import { FileTypeBadge, StatePill } from "@/components/atoms";
import { documentDate, documentFileHref, type StaffDocument } from "@/lib/documents";
import { cn } from "@/lib/utils";

import { DOCUMENT_COLUMNS as C } from "./DocumentTableHeader";

// One document (Figma "Doc / CPR certification card" 126:28353): white, slate-200 divider, 16 ×
// 12 padding, 16px gaps. The file badge and name (Semi Bold 14/20 slate-900, 12px apart);
// category, file type and dates 13/18 grey-700 ("—" when never updated); the status: New (info)
// or "Sign by Dec 5" (warning) pills without dots, else "Available" (13/18 slate-500); View and
// Download (Semi Bold 13/18 green-ink, 16px apart). The name opens the document too. Narrow
// tables (below 720px) stack it: badge, name and status, then category · type · date, then the
// actions.
export interface DocumentRowProps {
  document: StaffDocument;
  onDownload: (document: StaffDocument) => void;
}

const VALUE = "type-ui-13 text-grey-700";

export function DocumentRow({ document: d, onDownload }: DocumentRowProps) {
  const href = `/documents/${encodeURIComponent(d.id)}`;
  const tone = d.kind === "pdf" ? "pdf" : d.kind === "doc" ? "doc" : "other";
  const status = d.status ? (
    <StatePill tone={d.status.tone} dot={false}>
      {d.status.label}
    </StatePill>
  ) : (
    <span className="type-ui-13 text-slate-500">Available</span>
  );
  const actions = (
    <span className="flex items-center gap-4 type-ui-13 font-semibold text-green-ink">
      <Link href={href} className="underline-offset-2 hover:underline">
        View
      </Link>
      <a
        href={documentFileHref(d)}
        download
        onClick={() => onDownload(d)}
        className="underline-offset-2 hover:underline"
      >
        Download
      </a>
    </span>
  );
  const name = (
    <Link
      href={href}
      className="flex min-w-0 items-center gap-3 type-ui-14 font-semibold text-slate-900 underline-offset-2 hover:underline"
    >
      <FileTypeBadge label={d.fileType} tone={tone} />
      <span className="truncate">{d.name}</span>
    </Link>
  );

  return (
    <li className="border-b border-slate-200 bg-white px-4 py-3 transition-colors duration-150 last:border-b-0 hover:bg-slate-50/70">
      <div className="hidden items-center gap-4 @min-[720px]:flex">
        <span className={cn("flex min-w-0", C.document)}>{name}</span>
        <span className={cn(VALUE, C.category)}>{d.category}</span>
        <span className={cn(VALUE, C.fileType)}>{d.fileType}</span>
        <span className={cn(VALUE, C.added)}>{documentDate(d.added)}</span>
        <span className={cn(VALUE, C.updated)}>{d.updated ? documentDate(d.updated) : "—"}</span>
        <span className={C.status}>{status}</span>
        <span className={C.actions}>{actions}</span>
      </div>
      <div className="flex flex-col gap-2 @min-[720px]:hidden">
        <div className="flex items-center gap-3">
          <span className="flex min-w-0 flex-1">{name}</span>
          {status}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-11">
          <span className="flex-1 type-ui-12-17 text-slate-500">
            {`${d.category} · ${d.fileType} · ${documentDate(d.added)}`}
          </span>
          {actions}
        </div>
      </div>
    </li>
  );
}
