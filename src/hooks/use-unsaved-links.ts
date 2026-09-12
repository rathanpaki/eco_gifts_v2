"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function useUnsavedLinks(dirty: boolean, confirmLeave: (leave: () => void) => Promise<void>) {
  const router = useRouter();
  useEffect(() => {
    if (!dirty) return;
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.download || (anchor.target && anchor.target !== "_self")) return;
      const next = new URL(anchor.href, window.location.href);
      if (!["http:", "https:"].includes(next.protocol)) return;
      if (next.origin === location.origin && next.pathname === location.pathname && next.search === location.search) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      void confirmLeave(() => {
        if (next.origin === location.origin) router.push(next.pathname + next.search + next.hash);
        else window.location.assign(next.href);
      });
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [confirmLeave, dirty, router]);
}
