"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useHydratedReducedMotion();
  const duration = reduced ? 0.01 : 0.48;
  const routeClass = pathname.startsWith("/admin") ? "admin-route" : "customer-route";
  return (
      <motion.div
        animate={{ filter: "blur(0px)", opacity: 1, scale: 1, y: 0 }}
        className={`site-route route-frame ${routeClass}`}
        initial={{ filter: reduced ? "blur(0px)" : "blur(7px)", opacity: 0, scale: 0.992, y: 16 }}
        key={pathname}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
  );
}
