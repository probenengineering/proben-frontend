import type { StatePillTone } from "@/components/atoms";

import { dayKey, formatDay } from "./command-center/time";
import { formatBytes } from "./format-bytes";

// Your documents (Staffer › My documents, Figma 126:28299…126:28804). There's no API for them
// yet (docs/command-center.md R59): `ApiDocument` is the shape asked for, and the loader returns
// none until it exists. Pure, for the server loader and the client screens alike.

export interface ApiDocument {
  id: string;
  name: string;
  category: string;
  /** The file in the files service (opened through /api/files/<id>). */
  fileId: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt?: string | null;
  /** Something you need to do with it, e.g. sign it by a date. */
  action?: { type: "sign" | "acknowledge"; dueAt?: string | null } | null;
  /** When you first opened it; unopened recent documents are "New". */
  viewedAt?: string | null;
}

export type DocumentKind = "pdf" | "image" | "doc" | "other";

export interface StaffDocument {
  id: string;
  name: string;
  category: string;
  fileId: string;
  kind: DocumentKind;
  /** "PDF", "DOCX", "PNG". */
  fileType: string;
  /** "412 KB". */
  size: string;
  /** "2026-11-26". */
  added: string;
  updated: string | null;
  /** Added in the last 14 days. */
  recent: boolean;
  status: { label: string; tone: StatePillTone } | null;
  needsAction: boolean;
}

const RECENT_MS = 14 * 24 * 60 * 60_000;

const TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "image/png": "PNG",
  "image/jpeg": "JPG",
};

function kindOf(contentType: string): DocumentKind {
  if (contentType === "application/pdf") return "pdf";
  if (contentType.startsWith("image/")) return "image";
  if (contentType.includes("word")) return "doc";
  return "other";
}

function fileTypeOf(d: ApiDocument) {
  // The name's extension only when it has one ("CPR certification card" has none).
  const ext = /\.([a-z0-9]{1,5})$/i.exec(d.name)?.[1];
  return (
    TYPES[d.contentType] ??
    ext?.toUpperCase() ??
    d.contentType.split("/").pop()?.toUpperCase().slice(0, 4) ??
    "FILE"
  );
}

/** "Nov 26, 2026". */
export const documentDate = (key: string) =>
  formatDay(key, { month: "short", day: "numeric", year: "numeric" });

export function toStaffDocument(d: ApiDocument, timeZone: string, now: number): StaffDocument {
  const added = dayKey(d.createdAt, timeZone);
  const recent = now - Date.parse(d.createdAt) < RECENT_MS;
  const due = d.action?.dueAt ? dayKey(d.action.dueAt, timeZone) : null;
  const verb = d.action?.type === "acknowledge" ? "Acknowledge" : "Sign";
  const status = d.action
    ? {
        label: due ? `${verb} by ${formatDay(due, { month: "short", day: "numeric" })}` : verb,
        tone: "warning" as const,
      }
    : recent && !d.viewedAt
      ? { label: "New", tone: "info" as const }
      : null;
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    fileId: d.fileId,
    kind: kindOf(d.contentType),
    fileType: fileTypeOf(d),
    size: formatBytes(d.sizeBytes) ?? "—",
    added,
    updated: d.updatedAt ? dayKey(d.updatedAt, timeZone) : null,
    recent,
    status,
    needsAction: !!d.action,
  };
}

/** The file through our proxy: inline (preview) or as a download named after the document. */
export function documentFileHref(d: StaffDocument, inline = false) {
  const ext = d.fileType.toLowerCase();
  const name = d.name.toLowerCase().endsWith(`.${ext}`) ? d.name : `${d.name}.${ext}`;
  return `/api/files/${encodeURIComponent(d.fileId)}?name=${encodeURIComponent(name)}${inline ? "&inline=1" : ""}`;
}
