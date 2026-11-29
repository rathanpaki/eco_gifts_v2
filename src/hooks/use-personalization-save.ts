"use client";

import { useRef, useState } from "react";
import { useCreateCustomization, useUpdateCustomization } from "./use-customization";
import { customizationDesign } from "@/lib/customization-design";
import { writePersonalizationDraft, type PersonalizationDraft } from "@/lib/personalization-draft-storage";
import type { ImageLayer, SavedCustomization, TextLayer } from "@/types/customizer.types";

/** "review" saves the design but keeps the editor open on the review step. */
type Target = "cart" | "wishlist" | "review";
type Input = {
  productId: string; initialId?: string; texts: TextLayer[]; images: ImageLayer[];
  ready: boolean; exportPNG: () => Promise<Blob>;
  persist: (id?: string, request?: PersonalizationDraft["saveRequest"]) => PersonalizationDraft; clear: () => void;
  apply: (saved: SavedCustomization, target: Target) => Promise<void>;
};

export function usePersonalizationSave(input: Input) {
  const create = useCreateCustomization();
  const update = useUpdateCustomization();
  const busy = useRef(false);
  const savedId = useRef(input.initialId);
  const [destination, setDestination] = useState<Target>();
  const [error, setError] = useState<string>();

  async function save(target: Target) {
    if (busy.current || !input.ready) return;
    busy.current = true; setDestination(target); setError(undefined);
    try {
      const local = input.persist(savedId.current); // Durable browser copy before any network write.
      const design = customizationDesign(input.texts, input.images);
      const bytes = new TextEncoder().encode(JSON.stringify({ productId: input.productId, design, images: local.imageLayers }));
      const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), byte => byte.toString(16).padStart(2, "0")).join("");
      const request = local.saveRequest?.fingerprint === fingerprint ? local.saveRequest : { fingerprint, key: crypto.randomUUID() };
      input.persist(savedId.current, request); // Keep the retry identity across a reload or lost response.
      const payload = { productId: input.productId, design, preview: await input.exportPNG() };
      const saved = savedId.current
        ? await update.mutateAsync({ ...payload, id: savedId.current, idempotencyKey: request.key })
        : await create.mutateAsync({ ...payload, idempotencyKey: request.key });
      savedId.current = saved.id;
      input.persist(saved.id); // Preserve the returned ID even if attaching to the wishlist fails.
      writePersonalizationDraft(saved.id, local);
      await input.apply(saved, target);
      // Keep the browser draft while reviewing, so "Edit design" can still recover it.
      if (target !== "review") input.clear();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your personalization could not be saved. Your browser draft is still available to retry.");
    } finally { busy.current = false; setDestination(undefined); }
  }
  return { save, destination, error, pending: Boolean(destination) };
}
