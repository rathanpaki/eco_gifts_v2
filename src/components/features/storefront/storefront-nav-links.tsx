"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Occasions", href: "/occasions" },
  { label: "Personalize", href: "/shop?personalizable=true" },
  { label: "Sustainability", href: "/sustainability" },
] as const;

export function DesktopNavLinks() {
  const path = usePathname();
  return (
    <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Main navigation">
      {navigation.map((item) => {
        const active = isActive(item.href, path);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`premium-nav-link ${active ? "is-active" : ""}`}
            href={item.href}
            key={item.label}
          >
            {active ? (
              <motion.span
                className="premium-nav-pill"
                layoutId="storefront-active-route"
                transition={{ damping: 24, stiffness: 320, type: "spring" }}
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function isActive(href: string, path: string) {
  if (href === "/") return path === "/";
  if (href.includes("?") || href.includes("#")) return false;
  return path === href || path.startsWith(`${href}/`);
}

export const accountLinks = [
  ["Overview", "/account"], ["Orders", "/account/orders"],
  ["Addresses", "/account/addresses"], ["Preferences", "/account/preferences"],
  ["Gift profiles", "/account/gift-profiles"],
  ["Impact", "/account/impact"], ["Notifications", "/account/notifications"],
  ["Profile & privacy", "/account/settings"],
] as const;
