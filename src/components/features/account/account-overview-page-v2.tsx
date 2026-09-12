"use client";

import Link from "next/link";
import { useAccountSession } from "@/components/providers/account-session-provider";
import { useEcoImpactSummary } from "@/hooks/use-eco-contributions";
import { useOrderHistory } from "@/hooks/use-order-history";
import { useWishlist } from "@/hooks/use-wishlist";
import { RecentOrdersCarousel } from "./recent-orders-carousel";
import { useAccountProfile } from "@/hooks/use-account-profile";
import { DashboardPhoneVerification } from "@/components/features/profile/dashboard-phone-verification";
import { RequestError } from "@/components/ui/request-error";
import { recentOrderValues, verifiedContributionCount } from "@/lib/account-overview-values";
import { LogoDrawLoader } from "@/components/ui/logo-draw-loader";

export function AccountOverviewPage() {
  const user = useAccountSession();
  const history = useOrderHistory(user.uid);
  const impact = useEcoImpactSummary();
  const wishlist = useWishlist();
  const profile = useAccountProfile();
  if (
    history.isLoading ||
    impact.isLoading ||
    wishlist.isLoading ||
    profile.isPending
  )
    return <LogoDrawLoader label="Loading your dashboard" />;
  const orders = history.data?.pages.flatMap((page) => page.items) ?? [];
  const summary = recentOrderValues(orders, Boolean(history.hasNextPage));
  const requests = [history, impact, wishlist, profile];
  const failed = requests.filter(query => query.isError);
  const retry = () => Promise.all(failed.map(query => query.refetch()));
  const name =
    user.displayName?.trim().split(/\s+/)[0] ??
    user.email?.split("@")[0] ??
    "there";
  return (
    <section aria-labelledby="account-title">
      <header>
        <p className="text-[11px] font-semibold uppercase text-[var(--brand)] sm:hidden">Your EcoGifts account</p>
        <h1 id="account-title" className="serif mt-2 text-[31px] leading-none sm:mt-0 sm:text-[40px]">
          Welcome back, {name}
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Here’s what’s happening with your gifts.
        </p>
      </header>

      {failed.length ? <RequestError className="mt-5" title="Some account details could not be refreshed"
        message="Any last loaded details remain visible. A dash means the information is unavailable, not zero."
        retry={retry} pending={failed.some(query => query.isFetching)} /> : null}
      {profile.data && !profile.data.phoneVerified ? (
        <DashboardPhoneVerification
          initialPhone={profile.data.phone ?? ""}
          key={profile.data.phone ?? "new-phone"}
        />
      ) : null}

      <section className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-[var(--ink)] p-4 text-white sm:mt-6 sm:gap-4 sm:bg-transparent sm:p-0 sm:text-[var(--ink)]">
        <Metric
          label={summary.activeLabel}
          value={history.data ? summary.activeCount : "—"}
          tone="green"
        />
        <Metric
          label="Saved gifts"
          value={wishlist.data ? wishlist.data.length : "—"}
        />
        <Metric
          label="EcoPoints"
          value={impact.data ? impact.data.rewardPoints : "—"}
          tone="peach"
        />
      </section>

      <section className="mt-6">
        {history.data ? <RecentOrdersCarousel orders={summary.recent} /> : <p className="text-sm text-[var(--muted)]">Recent orders are unavailable. Use Try again above to reload them.</p>}
        {history.hasNextPage ? <p className="mt-3 text-xs text-[var(--muted)]">Based on your {orders.length} most recently loaded orders. <Link className="inline-flex min-h-11 items-center font-semibold text-[var(--brand)] underline" href="/account/orders">View full order history</Link></p> : null}
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4">
        <article className="glass-panel interactive-card min-h-28 rounded-2xl p-4 sm:min-h-32 sm:p-5">
          <h2 className="serif text-lg">Saved gift profiles</h2>
          <p className="mt-3 text-xs leading-4 text-[var(--muted)]">
            Keep recipients, occasions, and gift preferences together.
          </p>
          <Link
            href="/account/gift-profiles"
            className="mt-3 inline-flex min-h-11 items-center text-xs font-semibold text-[var(--brand)]"
          >
            Manage gift profiles
          </Link>
        </article>
        <article className="glass-panel interactive-card min-h-28 rounded-2xl p-4 sm:min-h-32 sm:p-5">
          <h2 className="serif text-lg">Your impact</h2>
          <p className="mt-3 text-xs leading-4 text-[var(--muted)]">
            {impact.data ? verifiedContributionCount(impact.data.contributions) : "—"} verified contributions
            <br />
            {impact.data ? impact.data.trees.length : "—"} tree records supported
          </p>
          <Link
            href="/account/impact"
            className="mt-3 inline-flex min-h-11 items-center text-xs font-semibold text-[var(--brand)]"
          >
            View impact records
          </Link>
        </article>
      </section>
    </section>
  );
}

function Metric({
  label,
  tone,
  value,
}: {
  label: string;
  tone?: "green" | "peach";
  value: number | string;
}) {
  const background =
    tone === "green"
      ? "sm:bg-[#eef4ee]"
      : tone === "peach"
        ? "sm:bg-[#f7eee7]"
        : "sm:bg-[var(--subtle)]";
  return (
    <article className={`interactive-card flex h-[72px] min-w-0 flex-col justify-center rounded-2xl p-0 sm:h-[102px] sm:p-5 ${background}`}>
      <p className="min-h-7 text-[10px] leading-[14px] text-white/80 sm:min-h-0 sm:text-[11px] sm:text-[var(--muted)]">{label}</p>
      <p className="serif mt-2 text-[23px] leading-none sm:mt-3 sm:text-[26px]">{value}</p>
    </article>
  );
}
