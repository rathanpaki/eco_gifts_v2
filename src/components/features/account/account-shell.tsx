import type { ReactNode } from "react";
import { AccountSessionProvider } from "@/components/providers/account-session-provider";
import { requireUserSession } from "@/services/server-api";
import { ContentSkeleton, Skeleton } from "@/components/ui/skeleton";
import { FigmaAccountSidebar } from "./figma-account-sidebar";

const MAIN_CLASS =
  "customer-content bg-[var(--page)] px-5 py-6 sm:px-8 sm:py-[44px] lg:px-[72px]";
const GRID_CLASS =
  "mx-auto grid min-h-[60vh] max-w-[1296px] gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10";

/** Account frame after the session is verified: sidebar plus the page. */
export async function AccountShell({ children }: { children: ReactNode }) {
  const user = await requireUserSession();
  return (
    <AccountSessionProvider user={user}>
      <main id="account-content" tabIndex={-1} className={MAIN_CLASS}>
        <div className={GRID_CLASS}>
          <div className="min-w-0 lg:order-2">{children}</div>
          <FigmaAccountSidebar
            displayName={user.displayName}
            email={user.email}
            isAdmin={user.role === "ADMIN"}
          />
        </div>
      </main>
    </AccountSessionProvider>
  );
}

/** Same frame while the session is checked, so nothing jumps when it arrives. */
export function AccountShellSkeleton() {
  return (
    <main className={MAIN_CLASS}>
      <div className={GRID_CLASS}>
        <div className="min-w-0 lg:order-2">
          <ContentSkeleton label="Loading your account" />
        </div>
        <div className="hidden flex-col gap-3 lg:flex" aria-hidden="true">
          <Skeleton className="h-16 w-full rounded-[18px]" />
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  );
}
