import { Suspense, type ReactNode } from "react";
import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import {
  AccountShell,
  AccountShellSkeleton,
} from "@/components/features/account/account-shell";

// The session check reads cookies and calls the API. Kept inside Suspense so
// the header and page frame render at once instead of blocking navigation.
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#account-content" className="customer-skip-link">Skip to account content</a>
      <StorefrontHeader />
      <Suspense fallback={<AccountShellSkeleton />}>
        <AccountShell>{children}</AccountShell>
      </Suspense>
    </>
  );
}
