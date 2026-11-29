import { Suspense } from "react";
import {
  AdminShell,
  AdminShellSkeleton,
} from "@/components/features/admin-shell/admin-shell";

// The admin check reads cookies and calls the API; inside Suspense it no longer
// blocks navigation, and the skeleton keeps the admin frame on screen.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
