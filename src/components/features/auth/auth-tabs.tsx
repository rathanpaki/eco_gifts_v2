import Link from "next/link";
import { authHref } from "@/lib/auth-navigation";

export function AuthTabs({ active, nextPath }: { active: "sign-in" | "sign-up"; nextPath?: string }) {
  return (
    <nav className="auth-tabs" aria-label="Authentication">
      <Link
        href={authHref("sign-in", nextPath)}
        aria-current={active === "sign-in" ? "page" : undefined}
        className={active === "sign-in" ? "auth-tab-active" : ""}
      >
        Sign in
      </Link>
      <Link
        href={authHref("sign-up", nextPath)}
        aria-current={active === "sign-up" ? "page" : undefined}
        className={active === "sign-up" ? "auth-tab-active" : ""}
      >
        Create account
      </Link>
    </nav>
  );
}
