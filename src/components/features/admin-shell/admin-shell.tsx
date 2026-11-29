import type { ReactNode } from "react";
import { requireAdminSession } from "@/services/server-api";
import { AdminSidebar } from "@/components/features/admin-shell/admin-sidebar";
import { ContentSkeleton, Skeleton } from "@/components/ui/skeleton";
import styles from "@/components/features/admin-shell/admin-shell.module.css";

export async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdminSession();
  return (
    <div className={styles.page}>
      <AdminSidebar operator={admin.email ?? "Administrator"} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}

/**
 * Shown while the admin session is verified. It mirrors the real frame but
 * contains no links or data, so nothing is exposed before the role check.
 */
export function AdminShellSkeleton() {
  return (
    <div className={styles.page}>
      <aside className={styles.sidebar} aria-hidden="true">
        <Skeleton className="skeleton-dark h-7 w-36" />
        <div className="mt-6 flex flex-col gap-3">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="skeleton-dark h-9 w-full rounded-xl" />
          ))}
        </div>
      </aside>
      <main className={styles.main}>
        <ContentSkeleton label="Loading admin" rows={2} />
      </main>
    </div>
  );
}
