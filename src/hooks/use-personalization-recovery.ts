"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { draftSnapshot, loadPersonalizationDraft, removePersonalizationDraft, writePersonalizationDraft, type PersonalizationDraft } from "@/lib/personalization-draft-storage";
import type { ImageLayer, TextLayer } from "@/types/customizer.types";

export function usePersonalizationRecovery(key: string, texts: TextLayer[], images: ImageLayer[], dirty: boolean, ready: boolean, restored: boolean) {
  const [message, setMessage] = useState(restored ? "Your unfinished browser draft has been restored." : "Drafts stay in this browser until you save your personalization.");
  const [error, setError] = useState<string>();
  const stopped = useRef(false);
  const metadata = useRef(loadPersonalizationDraft(key));
  const persist = useCallback((id?: string, request?: PersonalizationDraft["saveRequest"]) => {
    if (!ready) throw new Error("Please wait for your design images to finish loading.");
    const draft = { ...draftSnapshot(texts, images, id ?? metadata.current?.customizationId),
      ownerId: decodeURIComponent(key.split(":")[1]),
      saveRequest: request ?? metadata.current?.saveRequest };
    writePersonalizationDraft(key, draft);
    metadata.current = draft;
    return draft;
  }, [images, key, ready, texts]);

  useEffect(() => {
    if (!dirty || !ready || stopped.current) return;
    function flush() {
      if (stopped.current) return;
      try { persist(); setError(undefined); setMessage("Draft saved in this browser. Save your personalization to use it in your bag or wishlist."); }
      catch (reason) { setError(reason instanceof Error ? reason.message : "Your draft could not be saved in this browser."); }
    }
    const timer = window.setTimeout(flush, 350);
    const hidden = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("beforeunload", flush);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", flush);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [dirty, persist, ready]);

  function clear() {
    removePersonalizationDraft(key);
    stopped.current = true;
  }
  return { message, error, persist, clear };
}
