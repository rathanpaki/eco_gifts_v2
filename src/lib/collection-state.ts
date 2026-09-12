type QuerySnapshot = { data: unknown; isPending: boolean; isError: boolean };
export type CollectionState = "loading" | "error" | "empty" | "ready";

// A failed background refresh must not replace already-loaded content with an empty state.
export function collectionState(query: QuerySnapshot, count: number): CollectionState {
  if (query.data === undefined) return query.isPending ? "loading" : "error";
  return count === 0 ? "empty" : "ready";
}

export function savedChangesLabel(dirty: boolean, saved: boolean, pending: boolean) {
  if (pending) return "Saving your preferences…";
  if (dirty) return "You have unsaved changes.";
  return saved ? "Preferences saved." : "Changes apply to this account only.";
}
