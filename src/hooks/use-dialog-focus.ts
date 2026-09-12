"use client";

import { useEffect, useRef, type RefObject } from "react";

const dialogs: HTMLElement[] = [];
const selector = 'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]';

export function useDialogFocus(root: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const element = root.current;
    if (!active || !element) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogs.push(element);
    const items = () => [...element.querySelectorAll<HTMLElement>(selector)]
      .filter(item => item.getClientRects().length && !item.closest("[inert]"));
    const focusFirst = () => (element.querySelector<HTMLElement>("[data-dialog-autofocus]") ?? items()[0] ?? element).focus();
    focusFirst();
    const isTop = () => dialogs.at(-1) === element;
    function key(event: KeyboardEvent) {
      if (!isTop()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        close.current();
      }
      if (event.key !== "Tab") return;
      const options = items();
      const first = options[0], last = options.at(-1);
      if (!options.length) { event.preventDefault(); element!.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    function focus(event: FocusEvent) {
      if (isTop() && !element!.contains(event.target as Node)) focusFirst();
    }
    document.addEventListener("keydown", key);
    document.addEventListener("focusin", focus);
    return () => {
      const wasTop = isTop();
      dialogs.splice(dialogs.indexOf(element), 1);
      document.removeEventListener("keydown", key);
      document.removeEventListener("focusin", focus);
      if (wasTop && opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [active, root]);
}
