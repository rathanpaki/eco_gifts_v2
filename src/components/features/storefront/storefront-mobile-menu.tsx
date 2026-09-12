"use client";

import { motion, useIsPresent } from "motion/react";
import { MobileNavLinks } from "./storefront-nav-links";

export function StorefrontMobileMenu({ admin, cartCount, onClose }: {
  admin: boolean; cartCount: number; onClose: () => void;
}) {
  const present = useIsPresent();
  return (
    <motion.nav
      animate={{ height: "auto", opacity: 1 }}
      aria-label="Mobile navigation"
      aria-hidden={!present}
      inert={!present}
      className="glass-panel shell grid max-h-[var(--storefront-panel-room,60dvh)] gap-1 overflow-y-auto overscroll-contain rounded-b-2xl px-3 py-3 lg:hidden"
      exit={{ height: 0, opacity: 0 }}
      id="storefront-mobile-menu"
      initial={{ height: 0, opacity: 0 }}
      transition={{ damping: 25, stiffness: 260, type: "spring" }}
    >
      <MobileNavLinks admin={admin} cartCount={cartCount} close={onClose} />
    </motion.nav>
  );
}
