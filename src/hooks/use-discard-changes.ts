"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDialog } from "@/components/providers/feedback-provider";
import { registerUnsavedGuard } from "@/lib/unsaved-navigation";

export function useDiscardChanges(dirty: boolean, subject: string, pending = false, onDiscard?: () => void) {
  const { confirm } = useAppDialog();
  const asking = useRef(false);
  const ask = useCallback(async () => {
    if (pending || asking.current) return false;
    if (!dirty) return true;
    asking.current = true;
    try {
      return await confirm({
        title: "Discard your changes?",
        description: `Your unsaved ${subject} changes will be lost. Anything you saved earlier will stay unchanged.`,
        confirmLabel: "Discard changes",
        cancelLabel: "Keep editing",
        tone: "danger",
      });
    } finally { asking.current = false; }
  }, [confirm, dirty, pending, subject]);
  useEffect(() => {
    if (!dirty && !pending) return;
    return registerUnsavedGuard({ ask, discard: () => onDiscard?.() });
  }, [ask, dirty, onDiscard, pending]);
  return useCallback(async (leave: () => void) => {
    if (await ask()) { onDiscard?.(); leave(); }
  }, [ask, onDiscard]);
}
