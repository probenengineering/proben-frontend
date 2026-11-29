import type { Metadata } from "next";

import { DashboardHeader, DocumentList } from "@/components/organisms";
import { TasksTemplate } from "@/components/templates";
import { loadDocuments } from "@/lib/documents-data";

// Moving here from another page waits for this page, keeping the current page on screen (with the
// progress bar) instead of flashing a skeleton; the app layout covers a first visit.
export const instant = false;

export const metadata: Metadata = {
  title: "My documents | Proben",
};

// Staffer › My documents (Figma B1 126:28299, B4–B6). Empty until the documents API exists (R59).
export default async function DocumentsPage() {
  const documents = await loadDocuments();
  return (
    <TasksTemplate header={<DashboardHeader title="My documents" action={null} />} fill>
      <DocumentList documents={documents} />
    </TasksTemplate>
  );
}
