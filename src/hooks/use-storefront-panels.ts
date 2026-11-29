"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { usePathname } from "next/navigation";

type Panel = "search" | "menu";

export function useStorefrontPanels() {
  const path = usePathname();
  const [selection, setSelection] = useState<{ panel: Panel; path: string } | null>(null);
  const panel = selection?.path === path ? selection.panel : null;
  const root = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement | null>(null);
  // The mobile menu renders in a portal (so its frosted glass can blur the
  // page); it still counts as part of the header for outside-click logic.
  const menu = useRef<HTMLElement | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const close = useCallback((restoreFocus = false) => {
    setSelection(null);
    if (restoreFocus) opener.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!panel) return;
    const outside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target) &&
        !menu.current?.contains(event.target)
      ) close();
    };
    const navigation = () => close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("popstate", navigation);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("popstate", navigation);
    };
  }, [panel, close]);

  useEffect(() => {
    const header = root.current;
    const row = bar.current;
    if (!header || !row) return;
    const viewport = window.visualViewport;
    const updateSpace = () => {
      const bottom = (viewport?.height ?? window.innerHeight) + (viewport?.offsetTop ?? 0);
      const room = Math.max(80, bottom - row.getBoundingClientRect().bottom - 12);
      header.style.setProperty("--storefront-panel-room", room + "px");
      // Portalled panels sit outside the header, so expose the bar edge globally.
      document.documentElement.style.setProperty(
        "--storefront-bar-bottom",
        Math.max(0, row.getBoundingClientRect().bottom) + "px",
      );
    };
    const resize = () => {
      updateSpace();
      if (panel === "menu" && window.innerWidth >= 1024) close();
    };
    const observer = new ResizeObserver(updateSpace);
    observer.observe(header);
    updateSpace();
    window.addEventListener("resize", resize);
    viewport?.addEventListener("resize", updateSpace);
    viewport?.addEventListener("scroll", updateSpace);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      viewport?.removeEventListener("resize", updateSpace);
      viewport?.removeEventListener("scroll", updateSpace);
    };
  }, [panel, close]);

  return {
    rootRef: root, barRef: bar, menuRef: menu, close,
    menuOpen: panel === "menu",
    searchOpen: panel === "search",
    toggle(next: Panel, trigger: HTMLButtonElement) {
      opener.current = trigger;
      setSelection(current => current?.path === path && current.panel === next
        ? null : { panel: next, path });
    },
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (panel && event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    },
    onNavigate(event: MouseEvent<HTMLElement>) {
      if (event.target instanceof Element && event.target.closest("a[href]")) close();
    },
  };
}
