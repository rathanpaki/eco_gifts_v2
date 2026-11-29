"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Route wrapper. It used to re-mount (key={pathname}) and blur-fade the whole
 * page on every navigation, which hid finished content and made each visit
 * feel like a full reload. Sections now stream in with their own skeletons.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const routeClass = pathname.startsWith("/admin") ? "admin-route" : "customer-route";
  return <div className={`site-route route-frame ${routeClass}`}>{children}</div>;
}
