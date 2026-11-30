"use client";

import { useEffect } from "react";

import { Button, FileTypeBadge, Icon } from "@/components/atoms";
import { Breadcrumb, RequestSummary } from "@/components/molecules";
import { markDocumentViewedAction } from "@/lib/command-center/document-actions";
import { documentDate, documentFileHref, type StaffDocument } from "@/lib/documents";
import { showActionToast } from "@/lib/toast";

import { DocumentViewer } from "./DocumentViewer";

// A document's page (Figma B2 126:28469 PDF, B3 126:28537 Word): breadcrumb (My documents ›
// name); the header (file badge, name Semi Bold 20/28 over "Training · PDF · 412 KB" 13/18
// slate-500, 12px gap, and an outline Download pill with an 18px icon); then the preview and the
// 320px Details column (100px labels); 16px gaps, 20px sides. Phones: Details under the preview.
// Opening the page marks the document viewed (POST /documents/{id}/viewed), so it's no longer New.
export interface DocumentDetailProps {
  document: StaffDocument;
}

export function DocumentDetail({ document: d }: DocumentDetailProps) {
  useEffect(() => {
    void markDocumentViewedAction(d.id);
  }, [d.id]);
  const onDownload = () => showActionToast(`Downloading ${d.name} (${d.size})…`);
  const tone = d.kind === "pdf" ? "pdf" : d.kind === "doc" ? "doc" : "other";
  return (
    <div className="flex min-h-full flex-col gap-4 px-5">
      <Breadcrumb parent={{ label: "My documents", href: "/documents" }} current={d.name} />
      <div className="flex flex-wrap items-center gap-3">
        <FileTypeBadge label={d.fileType} tone={tone} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate type-ui-20 font-semibold text-slate-900">{d.name}</h2>
          <p className="type-ui-13 text-slate-500">{`${d.category} · ${d.fileType} · ${d.size}`}</p>
        </div>
        <Button
          variant="outline"
          size="pill-lg"
          className="gap-2"
          render={<a href={documentFileHref(d)} download onClick={onDownload} />}
          nativeButton={false}
        >
          <Icon name="download-grey-18" size={18} />
          Download
        </Button>
      </div>
      <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:gap-0">
        <DocumentViewer document={d} onDownload={onDownload} />
        <RequestSummary
          title="Details"
          labelWidth="sm"
          divided={false}
          rows={[
            { label: "Category", value: d.category },
            { label: "File type", value: d.fileType },
            { label: "File size", value: d.size },
            { label: "Date added", value: documentDate(d.added) },
            { label: "Last updated", value: d.updated ? documentDate(d.updated) : "—" },
          ]}
        />
      </div>
    </div>
  );
}
