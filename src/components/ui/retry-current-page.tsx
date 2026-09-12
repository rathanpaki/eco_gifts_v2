"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RequestError } from "./request-error";

export function RetryCurrentPage({ title }: { title: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <RequestError title={title} message="Try again to reload this page without losing your filters."
    pending={pending} retry={() => startTransition(() => router.refresh())} />;
}
