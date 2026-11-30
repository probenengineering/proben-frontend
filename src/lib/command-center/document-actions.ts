"use server";

import { commandCenter } from "./api";

// Opening or downloading one of your documents: POST /documents/{id}/viewed. The API keeps the
// first time, so calling it again is harmless. Best effort: a failure only leaves "New" showing.

export async function markDocumentViewedAction(id: string): Promise<void> {
  await commandCenter(`/documents/${encodeURIComponent(String(id))}/viewed`, {
    method: "POST",
  }).catch(() => undefined);
}
