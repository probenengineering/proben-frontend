"use client";

import { useState } from "react";

import { Button, FileTypeBadge, Icon } from "@/components/atoms";
import { documentFileHref, type StaffDocument } from "@/lib/documents";
import { cn } from "@/lib/utils";

// Document preview area (Figma "Viewer" 126:28503 PDF, 126:28571 can't preview): file-viewer
// grey, 16px radius. PDFs open in the browser's own viewer (its page controls replace Figma's
// drawn page and "Page 1 of 1" chip); images show as they are. Anything else (Word and other
// files, B3): the file badge, "This file can't be previewed here" (Semi Bold 18/26 slate-900),
// a line on how to open it (14/20 slate-500) and a green Download file pill; 12px gaps.
export interface DocumentViewerProps {
  document: StaffDocument;
  onDownload: (document: StaffDocument) => void;
}

const HOW_TO_OPEN: Record<StaffDocument["kind"], string> = {
  pdf: "",
  image: "",
  doc: "Word documents open in your own app. Download it to view.",
  other: "This file opens in its own app. Download it to view.",
};

export function DocumentViewer({ document: d, onDownload }: DocumentViewerProps) {
  // The file didn't load (still being scanned, removed, or no access). No Figma frame: the
  // "can't be previewed" layout with an explanation and no download.
  const [failed, setFailed] = useState(false);
  // The PDF stays hidden until it's known to be one, so an error page never flashes.
  const [ready, setReady] = useState(false);
  const check = (frame: HTMLIFrameElement | null, loaded: boolean) => {
    const doc = frame?.contentDocument;
    // Unreadable once loaded (e.g. Firefox's own PDF viewer): trust it's the PDF.
    if (!doc) return void (loaded && setReady(true));
    if (doc.URL === "about:blank" || doc.readyState !== "complete") return;
    if (doc.contentType === "application/pdf") setReady(true);
    else setFailed(true);
  };

  const frame =
    "flex min-h-120 min-w-0 flex-1 flex-col items-center justify-center overflow-clip rounded-[16px] bg-file-viewer";

  if (failed) {
    return (
      <div className={`${frame} gap-3 px-6 py-6 text-center`}>
        <FileTypeBadge label={d.fileType} tone={d.kind === "pdf" ? "pdf" : "other"} />
        <p className="type-ui-18-26 font-semibold text-slate-900">This file isn’t available</p>
        <p className="type-ui-14 text-slate-500">
          It may still be getting checked, or it was removed. Try again later.
        </p>
      </div>
    );
  }
  if (d.kind === "pdf") {
    return (
      <div className={frame}>
        <iframe
          src={documentFileHref(d, true)}
          title={d.name}
          // Same-origin: an error answer loads as text instead of the PDF viewer. Checked on load
          // and on mount (it may have loaded before hydration, when onLoad wasn't attached yet).
          ref={(frame) => check(frame, false)}
          onLoad={(e) => check(e.currentTarget, true)}
          className={cn(
            "min-h-120 w-full flex-1 border-0 transition-opacity duration-200 motion-reduce:transition-none",
            ready ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
    );
  }
  if (d.kind === "image") {
    return (
      <div className={`${frame} p-6`}>
        {/* A proxied, authenticated file: not a static asset next/image can optimise. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={documentFileHref(d, true)}
          alt={d.name}
          onError={() => setFailed(true)}
          className="max-h-full max-w-full object-contain shadow-[0_2px_8px_rgb(0_0_0/0.08)]"
        />
      </div>
    );
  }
  return (
    <div className={`${frame} gap-3 px-6 py-6 text-center`}>
      <FileTypeBadge label={d.fileType} tone={d.kind === "doc" ? "doc" : "other"} />
      <p className="type-ui-18-26 font-semibold text-slate-900">
        This file can’t be previewed here
      </p>
      <p className="type-ui-14 text-slate-500">{HOW_TO_OPEN[d.kind]}</p>
      <Button
        variant="green"
        size="pill-lg"
        className="gap-2"
        render={<a href={documentFileHref(d)} download onClick={() => onDownload(d)} />}
        nativeButton={false}
      >
        <Icon name="download-white-18" size={18} />
        Download file
      </Button>
    </div>
  );
}
