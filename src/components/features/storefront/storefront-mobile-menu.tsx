"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import {
  ChevronRight,
  Gift,
  Heart,
  Home,
  LayoutDashboard,
  Leaf,
  PenLine,
  PartyPopper,
  Search,
  ShoppingBag,
  User,
  type LucideIcon,
} from "lucide-react";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import { useHydrated } from "@/hooks/use-hydrated";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";
import { accountLinks, isActive, navigation } from "./storefront-nav-links";

const icons: Record<(typeof navigation)[number]["label"], LucideIcon> = {
  Home,
  Shop: Gift,
  Occasions: PartyPopper,
  Personalize: PenLine,
  Sustainability: Leaf,
};

/**
 * Mobile navigation as a liquid-glass sheet over a dimmed, blurred page.
 *
 * Rendered in a portal: the header is itself frosted glass, and a frosted
 * element nested inside another can only blur its parent, not the page. It
 * opens below the header bar so search, bag and the close button stay usable.
 * Frost is set with Tailwind classes; the CSS build mangles hand-written
 * backdrop-filter rules.
 */
export function StorefrontMobileMenu({
  admin,
  cartCount,
  signedIn,
  menuRef,
  onClose,
}: {
  admin: boolean;
  cartCount: number;
  signedIn: boolean;
  menuRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const hydrated = useHydrated();
  useBodyScrollLock(true);
  useMenuFocus(menuRef);
  if (!hydrated) return null;
  return createPortal(
    <MenuOverlay
      admin={admin}
      cartCount={cartCount}
      signedIn={signedIn}
      menuRef={menuRef}
      onClose={onClose}
    />,
    document.body,
  );
}

function MenuOverlay({
  admin,
  cartCount,
  signedIn,
  menuRef,
  onClose,
}: {
  admin: boolean;
  cartCount: number;
  signedIn: boolean;
  menuRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const path = usePathname();
  const router = useRouter();
  const reduced = useHydratedReducedMotion();
  const [term, setTerm] = useState("");
  const accountHref = admin ? "/admin" : "/account";

  const search = (event: FormEvent) => {
    event.preventDefault();
    const value = term.trim();
    onClose();
    router.push(value ? `/shop?search=${encodeURIComponent(value)}` : "/shop");
  };

  return (
    // No filter/opacity on this wrapper: it would stop the sheet's frost.
    <div
      className="fixed inset-x-0 bottom-0 z-[60] lg:hidden"
      style={{ top: "var(--storefront-bar-bottom, 64px)" }}
    >
      {/* Tap-outside area; keyboard users close with Escape or the header button. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-[rgba(16,26,19,.32)] backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.25 }}
        onClick={onClose}
      />
      <motion.nav
        ref={menuRef}
        id="storefront-mobile-menu"
        aria-label="Mobile navigation"
        className="liquid-sheet absolute inset-x-3 top-2 bottom-3 flex flex-col gap-4 overflow-y-auto overscroll-contain rounded-[28px] border border-white/65 p-4 backdrop-blur-[38px] backdrop-saturate-[1.8]"
        initial={reduced ? false : { opacity: 0, y: -14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ damping: 26, stiffness: 300, type: "spring" }}
      >
        <ul className="grid gap-1.5">
          {navigation.map((item, index) => {
            const Icon = icons[item.label];
            const active = isActive(item.href, path);
            return (
              <motion.li
                key={item.label}
                initial={reduced ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 + index * 0.035 }}
              >
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                  className={`liquid-row flex min-h-[52px] items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold ${active ? "is-active" : ""}`}
                >
                  <span className="liquid-icon grid size-9 shrink-0 place-items-center rounded-xl">
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight aria-hidden="true" size={16} className="opacity-50" />
                </Link>
              </motion.li>
            );
          })}
        </ul>

        <div className="grid grid-cols-3 gap-2">
          <QuickTile href="/wishlist" label="Wishlist" icon={Heart} active={path === "/wishlist"} onClose={onClose} />
          <QuickTile
            href={accountHref}
            label={admin ? "Admin" : "Account"}
            icon={admin ? LayoutDashboard : User}
            active={path.startsWith(accountHref)}
            onClose={onClose}
            fallbackHref={signedIn ? undefined : "/sign-in?next=%2Faccount"}
          />
          <QuickTile
            href="/cart"
            label={cartCount ? `Bag · ${cartCount}` : "Bag"}
            icon={ShoppingBag}
            active={path === "/cart"}
            onClose={onClose}
          />
        </div>

        <form role="search" onSubmit={search} className="liquid-row flex min-h-12 items-center gap-2 rounded-2xl px-3">
          <Search aria-hidden="true" size={17} className="shrink-0 text-[var(--brand)]" />
          <input
            aria-label="Search the collection"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            enterKeyHint="search"
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search gifts"
            type="search"
            value={term}
          />
        </form>

        {signedIn ? (
          <section aria-label="Your account">
            <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[.14em] text-[var(--brand)]">
              Your account
            </p>
            <div className="flex flex-wrap gap-1.5">
              {accountLinks.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
                  aria-current={path === href ? "page" : undefined}
                  className={`liquid-chip min-h-10 rounded-full px-3.5 py-2 text-xs font-semibold ${path === href ? "is-active" : ""}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link href="/sign-in" onClick={onClose} className="liquid-chip grid min-h-11 place-items-center rounded-2xl text-sm font-semibold">
              Sign in
            </Link>
            <Link href="/sign-up" onClick={onClose} className="grid min-h-11 place-items-center rounded-2xl bg-[var(--brand)] text-sm font-semibold text-white">
              Create account
            </Link>
          </div>
        )}

        <p className="mt-auto px-1 pt-2 text-center text-[11px] text-[var(--muted)]">
          Carbon-neutral delivery · 30-day returns
        </p>
      </motion.nav>
    </div>
  );
}

function QuickTile(props: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClose: () => void;
  fallbackHref?: string;
}) {
  const Icon = props.icon;
  return (
    <Link
      href={props.fallbackHref ?? props.href}
      onClick={props.onClose}
      aria-current={props.active ? "page" : undefined}
      className={`liquid-tile flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold ${props.active ? "is-active" : ""}`}
    >
      <Icon aria-hidden="true" size={19} />
      {props.label}
    </Link>
  );
}

/**
 * Keyboard support without stealing focus on open: Tab from the menu button
 * enters the menu, focus wraps inside it, and Shift+Tab from the first item
 * returns to the button. Escape is handled by the header.
 */
function useMenuFocus(menuRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const trigger = () =>
      document.querySelector<HTMLElement>('[aria-controls="storefront-mobile-menu"]');
    const items = () =>
      [...(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button, input") ?? [])]
        .filter((item) => item.getClientRects().length);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const list = items();
      const first = list[0];
      const last = list.at(-1);
      const active = document.activeElement;
      if (!first || !last) return;
      if (!event.shiftKey && active === trigger()) {
        event.preventDefault();
        first.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        trigger()?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuRef]);
}
