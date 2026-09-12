"use client";

import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@/hooks/use-hydrated";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import { useDialogFocus } from "@/hooks/use-dialog-focus";

export function ModalPortal({ children, pending, onClose }: {
  children: ReactNode; pending?: boolean; onClose: () => void;
}) {
  const hydrated = useHydrated();
  const root = useRef<HTMLDivElement>(null);
  useBodyScrollLock(true);
  useDialogFocus(root, hydrated, () => { if (!pending) onClose(); });
  return hydrated ? createPortal(<div ref={root} tabIndex={-1}>{children}</div>, document.body) : null;
}
