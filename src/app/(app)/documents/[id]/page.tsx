import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DashboardHeader, DocumentDetail } from "@/components/organisms";
import { TasksTemplate } from "@/components/templates";
import { loadDocument } from "@/lib/documents-data";

// Moving here from another page waits for this page, keeping the current page on screen (with the
// progress bar) instead of flashing a skeleton; the app layout covers a first visit.
export const instant = false;

export const metadata: Metadata = {
  title: "My documents | Proben",
};

// One of your documents (Figma B2 126:28469 PDF, B3 126:28537 can't preview).
export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await loadDocument(id);
  if (!document) notFound();
  return (
    <TasksTemplate header={<DashboardHeader title="My documents" action={null} />} fill>
      <DocumentDetail document={document} />
    </TasksTemplate>
  );
}
