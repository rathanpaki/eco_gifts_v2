import type { OrderSummary } from "@/types/checkout";

export function recentOrderValues(orders: OrderSummary[], hasMore: boolean) {
  const active = orders.filter(order => !["delivered", "cancelled"].includes(order.fulfillmentStatus));
  return {
    activeCount: active.length,
    activeLabel: hasMore ? "Recent active orders" : "Active orders",
    recent: (active.length ? active : orders).slice(0, 6),
  };
}

export function verifiedContributionCount(contributions: { status: string }[]) {
  return contributions.filter(item => item.status === "verified").length;
}
