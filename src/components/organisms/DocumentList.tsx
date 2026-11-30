"use client";

import { useState } from "react";

import {
  DocumentsEmpty,
  FilterSelect,
  InlineStats,
  NoticeBanner,
  PillSearch,
} from "@/components/molecules";
import { markDocumentViewedAction } from "@/lib/command-center/document-actions";
import type { StaffDocument } from "@/lib/documents";
import { showActionToast } from "@/lib/toast";

import { DocumentTable } from "./DocumentTable";

// My documents body (Figma B1 126:28299, no results B5 126:28767, empty B6 126:28804): the intro
// (14/20 slate-500), counts (documents; added recently and needs action while not searching),
// the 320px search and Category pill with "6 documents" on the right, then the table or an empty
// state; 20px gaps. Search matches the name, category or file type. Download saves the file and
// shows "Downloading CPR certification card (412 KB)…" (B4 126:28596), and counts as opening it.
export interface DocumentListProps {
  documents: StaffDocument[];
  /** The list couldn't load. */
  error?: string;
}

export function DocumentList({ documents, error }: DocumentListProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const q = query.trim().toLowerCase();
  const narrowed = q !== "" || category !== "all";
  const shown = documents.filter(
    (d) =>
      (category === "all" || d.category === category) &&
      (!q || [d.name, d.category, d.fileType].some((v) => v.toLowerCase().includes(q))),
  );
  const categories = [...new Set(documents.map((d) => d.category))].sort();
  const plural = (n: number) => `${n} ${n === 1 ? "document" : "documents"}`;

  const onDownload = (d: StaffDocument) => {
    showActionToast(`Downloading ${d.name} (${d.size})…`);
    void markDocumentViewedAction(d.id);
  };

  return (
    <div className="flex min-h-full flex-col gap-5 px-5">
      <p className="type-ui-14 text-slate-500">View and access your available documents.</p>
      <InlineStats
        stats={[
          {
            icon: "stat-documents-16",
            value: documents.length,
            label: documents.length === 1 ? "document" : "documents",
          },
          ...(narrowed || documents.length === 0
            ? []
            : [
                {
                  icon: "stat-recent-16" as const,
                  value: documents.filter((d) => d.recent).length,
                  label: "added recently",
                },
                {
                  icon: "stat-action-16" as const,
                  value: documents.filter((d) => d.needsAction).length,
                  label: "needs action",
                },
              ]),
        ]}
      />
      {error && <NoticeBanner message={error} />}
      <div className="flex flex-wrap items-center gap-2.5">
        <PillSearch
          size="lg"
          value={query}
          onChange={setQuery}
          placeholder="Search by name, category, or file"
          className="w-full sm:w-80"
        />
        <FilterSelect
          label="Filter documents by category"
          variant="status"
          showDot={false}
          fieldLabel="Category"
          value={category}
          onChange={setCategory}
          options={[
            { id: "all", label: "All documents" },
            ...categories.map((c) => ({ id: c, label: c })),
          ]}
          active={category !== "all"}
        />
        <span className="flex-1" />
        <span className="type-ui-13 text-slate-500">{plural(shown.length)}</span>
      </div>
      {documents.length === 0 ? (
        <DocumentsEmpty
          title="No documents available"
          message="Your documents will appear here when they are shared with you."
        />
      ) : shown.length === 0 ? (
        <DocumentsEmpty
          title="No matching documents"
          message="Try a different name or category."
          onClear={() => {
            setQuery("");
            setCategory("all");
          }}
        />
      ) : (
        <DocumentTable documents={shown} onDownload={onDownload} />
      )}
    </div>
  );
}
