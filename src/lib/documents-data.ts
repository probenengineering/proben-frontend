import "server-only";

import { connection } from "next/server";

import type { StaffDocument } from "./documents";

// Your documents for the My documents pages. The backend has no documents API yet (asked for in
// docs/command-center.md R59: GET /documents and GET /documents/{id}, items shaped like
// `ApiDocument` in lib/documents), so there are none and the list shows "No documents available".
// When it ships, fetch here and map each item with toStaffDocument(item, timezone, now).

export async function loadDocuments(): Promise<StaffDocument[]> {
  await connection();
  return [];
}

export async function loadDocument(id: string): Promise<StaffDocument | null> {
  await connection();
  return (await loadDocuments()).find((d) => d.id === id) ?? null;
}
