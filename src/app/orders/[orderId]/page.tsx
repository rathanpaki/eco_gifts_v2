import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderPage } from "@/components/features/orders/order-page";
import { OrderDetailSkeleton } from "@/components/features/orders/order-detail-skeleton";
import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { requireUserSession } from "@/services/server-api";

export const metadata: Metadata = {
  title: "Order | EcoGifts",
  description: "Review your EcoGifts order status and delivery details.",
};

export default async function OrderRoute({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  // The header shows at once; the session check and order stream into the body.
  return (
    <>
      <StorefrontHeader />
      <Suspense fallback={<OrderDetailSkeleton />}>
        <SignedInOrder orderId={orderId} />
      </Suspense>
    </>
  );
}

async function SignedInOrder({ orderId }: { orderId: string }) {
  const user = await requireUserSession(`/orders/${orderId}`);
  return <OrderPage orderId={orderId} userId={user.uid} />;
}
