"use client";

import Link from "next/link";
import { Heart, Leaf, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import type { MouseEventHandler, ReactNode } from "react";
import { useStorefrontPanels } from "@/hooks/use-storefront-panels";
import { PromotionBanner } from "@/components/features/promotions/promotion-banner";
import { useCartQuery } from "@/hooks/use-cart";
import { useCurrentSession } from "@/hooks/use-current-session";
import { useStoreSettings } from "@/hooks/use-store-settings";
import { DesktopNavLinks } from "./storefront-nav-links";
import { StorefrontMobileMenu } from "./storefront-mobile-menu";
import { StorefrontSearchPopover } from "./storefront-search-popover";

export function StorefrontHeader() {
  const { rootRef, barRef, menuRef, menuOpen, searchOpen, toggle, close, onKeyDown, onNavigate } = useStorefrontPanels();
  const path = usePathname();
  const { data: cart } = useCartQuery();
  const { data: session } = useCurrentSession();
  const store = useStoreSettings();
  const cartCount = cart?.totalQuantity ?? 0;
  const acceptingOrders = store.data?.storefrontActive !== false;
  const isAdmin = session?.role === "ADMIN";
  const accountHref = isAdmin ? "/admin" : "/account";

  return (
    <>
      <header className="glass-navbar sticky top-0 z-50" ref={rootRef} onKeyDown={onKeyDown} onClickCapture={onNavigate}>
        {acceptingOrders ? <PromotionBanner /> : <PausedBanner />}
        <div ref={barRef} className="mx-auto flex h-16 w-full max-w-[1280px] items-center px-4 sm:h-[72px] sm:w-[calc(100%_-_40px)] sm:gap-[22px] sm:px-0">
          <Link
            aria-label="EcoGifts home"
            className="serif group flex shrink-0 items-center gap-2 text-2xl text-[var(--ink)] transition hover:text-[var(--brand)]"
            href="/"
          >
            <span className="hidden size-8 place-items-center rounded-full bg-white/45 transition duration-500 group-hover:rotate-12 group-hover:scale-110 sm:grid">
              <Leaf aria-hidden="true" size={20} />
            </span>
            {store.data?.storeName ?? "EcoGifts"}
          </Link>

          <DesktopNavLinks />

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <button
              aria-expanded={searchOpen}
              aria-controls="storefront-gift-search"
              aria-label={searchOpen ? "Close gift search" : "Search gifts"}
              className={`nav-icon glass-soft grid size-11 place-items-center rounded-xl ${searchOpen ? "is-active" : ""}`}
              onClick={(event) => toggle("search", event.currentTarget)}
              type="button"
            >
              {searchOpen ? <X aria-hidden="true" size={18} /> : <Search aria-hidden="true" size={18} />}
            </button>
            <HeaderAction active={path === "/wishlist"} href="/wishlist" label="Open your wishlist">
              <Heart aria-hidden="true" size={18} />
            </HeaderAction>
            <HeaderAction active={path.startsWith(accountHref)} href={accountHref} label={isAdmin ? "Open the admin dashboard" : "Open your account"}>
              <User aria-hidden="true" size={18} />
            </HeaderAction>
            <Link
              aria-current={path === "/cart" ? "page" : undefined}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="premium-action flex h-11 min-w-[62px] items-center justify-center gap-1 rounded-xl bg-[var(--brand)] px-3 text-white"
              href="/cart"
            >
              <ShoppingBag aria-hidden="true" size={18} />
              {cartCount ? <span className="text-xs font-semibold">{cartCount}</span> : null}
            </Link>
          </div>

          <div className="ml-auto flex items-center lg:hidden">
            <MobileIcon active={searchOpen} controls="storefront-gift-search" label={searchOpen ? "Close gift search" : "Search gifts"} onClick={(event) => toggle("search", event.currentTarget)}>
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </MobileIcon>
            <Link aria-label={`Shopping bag with ${cartCount} items`} className={`nav-icon relative grid size-11 place-items-center rounded-xl text-[var(--brand)] ${path === "/cart" ? "is-active" : ""}`} href="/cart">
              <ShoppingBag size={20} />
              {cartCount ? <motion.span animate={{ scale: 1 }} className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-[var(--brand)] text-[10px] font-semibold text-white" initial={{ scale: 0 }}>{Math.min(cartCount, 9)}</motion.span> : null}
            </Link>
            <MobileIcon active={menuOpen} controls="storefront-mobile-menu" expanded={menuOpen} label={menuOpen ? "Close navigation" : "Open navigation"} onClick={(event) => toggle("menu", event.currentTarget)}>
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </MobileIcon>
          </div>
        </div>

        <AnimatePresence>{searchOpen ? <StorefrontSearchPopover /> : null}</AnimatePresence>
        <AnimatePresence initial={false}>
          {menuOpen ? (
            <StorefrontMobileMenu
              admin={isAdmin}
              cartCount={cartCount}
              signedIn={Boolean(session)}
              menuRef={menuRef}
              onClose={() => close()}
            />
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}

function HeaderAction({ active, children, href, label }: { active: boolean; children: ReactNode; href: string; label: string }) {
  return <Link aria-current={active ? "page" : undefined} aria-label={label} className={`nav-icon glass-soft grid size-11 place-items-center rounded-xl ${active ? "is-active" : ""}`} href={href}>{children}</Link>;
}

function MobileIcon(props: { active: boolean; children: ReactNode; controls?: string; expanded?: boolean; label: string; onClick: MouseEventHandler<HTMLButtonElement> }) {
  return <button aria-controls={props.controls} aria-expanded={props.expanded ?? props.active} aria-label={props.label} className={`nav-icon grid size-11 place-items-center rounded-xl text-[var(--brand)] ${props.active ? "is-active" : ""}`} onClick={props.onClick} type="button">{props.children}</button>;
}

function PausedBanner() {
  return <div className="bg-[#252a26]/95 px-4 py-2 text-center text-[11px] font-medium text-white backdrop-blur">Ordering is temporarily paused. You can still browse the collection.</div>;
}
