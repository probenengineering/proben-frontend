import "server-only";

import { ApiError, errorMessage } from "@/lib/auth/api";
import { sessionEnded } from "@/lib/auth/session";
import { commandCenter, getTimezone, requestTime } from "@/lib/command-center/api";
import type { Page } from "@/lib/command-center/types";

import { type ApiDocument, type StaffDocument, toStaffDocument } from "./documents";

// Your documents for the My documents pages (GET /documents, GET /documents/{id}). Dates are read
// in the home's zone; "New" (unopened, from the last 14 days) is worked out in toStaffDocument.

export interface DocumentsData {
  documents: StaffDocument[];
  /** Set when the list couldn't load. */
  error?: string;
}

export async function loadDocuments(): Promise<DocumentsData> {
  const now = await requestTime();
  try {
    const tz = await getTimezone();
    const page = await commandCenter<Page<ApiDocument>>("/documents?limit=100");
    return { documents: page.items.map((d) => toStaffDocument(d, tz, now)) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    return { documents: [], error: errorMessage(error) };
  }
}

/** One document, or null when it isn't yours or doesn't exist. */
export async function loadDocument(id: string): Promise<StaffDocument | null> {
  const now = await requestTime();
  try {
    const tz = await getTimezone();
    const d = await commandCenter<ApiDocument>(`/documents/${encodeURIComponent(id)}`);
    return toStaffDocument(d, tz, now);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) sessionEnded(error);
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) return null;
    throw error;
  }
}
