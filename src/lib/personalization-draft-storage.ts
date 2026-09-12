import { personalizationImageDataUrl } from "@/lib/personalization-image-blob";
import { personalizationDraftSchema, type PersonalizationDraft } from "./personalization-draft-schema";
import type { ImageLayer, TextLayer } from "@/types/customizer.types";

export type { PersonalizationDraft } from "./personalization-draft-schema";
const PREFIX = "ecogifts:personalization:";

export function draftSnapshot(textLayers: TextLayer[], imageLayers: ImageLayer[], customizationId?: string): PersonalizationDraft {
  return personalizationDraftSchema.parse({
    textLayers, imageLayers,
    savedAt: new Date().toISOString(), customizationId,
  });
}

export function writePersonalizationDraft(id: string, draft: PersonalizationDraft) {
  const value = JSON.stringify(personalizationDraftSchema.parse(draft));
  try {
    // Never evict another saved design: it may contain its only editable images.
    localStorage.setItem(PREFIX + id, value);
  } catch (error) {
    throw new Error("Your browser could not save this draft. Free some browser storage and retry before leaving.", { cause: error });
  }
}

export async function savePersonalizationDraft(id: string, texts: TextLayer[], images: ImageLayer[]) {
  const serialized = await Promise.all(images.map(async layer => ({
    ...layer, src: layer.src.startsWith("data:image/") ? layer.src : await personalizationImageDataUrl(layer.src),
  })));
  const draft = draftSnapshot(texts, serialized);
  writePersonalizationDraft(id, draft);
  return draft;
}

export function loadPersonalizationDraft(id: string): PersonalizationDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const value = localStorage.getItem(PREFIX + id);
    if (!value) return null;
    const parsed = personalizationDraftSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch { return null; }
}

export function removePersonalizationDraft(id: string) {
  localStorage.removeItem(PREFIX + id);
}
