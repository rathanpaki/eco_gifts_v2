import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderTrackingPage } from "@/components/features/orders/order-tracking-page-v2";
import { OrderDetailSkeleton } from "@/components/features/orders/order-detail-skeleton";
import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { requireUserSession } from "@/services/server-api";

export const metadata: Metadata = {
  title: "Track order | EcoGifts",
  description: "Follow your EcoGifts order from production to delivery.",
};

export default async function TrackingRoute({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  // The header shows at once; the session check and order stream into the body.
  return (
    <>
      <StorefrontHeader />
      <Suspense fallback={<OrderDetailSkeleton label="Loading tracking details" />}>
        <SignedInTracking orderId={orderId} />
      </Suspense>
    </>
  );
}

async function SignedInTracking({ orderId }: { orderId: string }) {
  const user = await requireUserSession(`/orders/${orderId}/tracking`);
  return <OrderTrackingPage orderId={orderId} userId={user.uid} />;
}
