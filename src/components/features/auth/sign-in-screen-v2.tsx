"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AuthButton,
  AuthField,
  AuthNotice,
} from "@/components/features/auth/auth-primitives";
import {
  AuthLogo,
  AuthSplitBrand,
} from "@/components/features/auth/auth-split-brand";
import { AuthTabs } from "@/components/features/auth/auth-tabs";
import { useAuthAction } from "@/hooks/use-auth-action";
import { signIn, signInSchema, signInWithGoogle } from "@/services/auth.service";
import type { SessionUser } from "@/types/auth";
import { GoogleMark } from "./google-mark";
import { authDestination, authHref } from "@/lib/auth-navigation";
import { useFormValidation } from "@/hooks/use-form-validation";

export function SignInScreen({ nextPath, accountDeleted }: { nextPath?: string; accountDeleted?: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { error, pending, run } = useAuthAction();
  const validation = useFormValidation();
  const [rememberMe, setRememberMe] = useState(true);
  const finish = (user: SessionUser) => {
    queryClient.clear();
    router.replace(authDestination(user, nextPath));
    router.refresh();
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const data = validation.validate(signInSchema, { ...values, rememberMe }, event.currentTarget);
    if (!data) return;
    const user = await run(() => signIn(data));
    if (user) finish(user);
  };
  const google = async () => {
    const user = await run(() => signInWithGoogle(rememberMe));
    if (user) finish(user);
  };
  return (
    <main className="sign-in-layout">
      <AuthSplitBrand />
      <section className="auth-split-panel">
        <AuthLogo />
        <div className="auth-form-content">
          <h1 className="serif">Welcome back</h1>
          <p className="auth-lead">
            Track gifts, saved details, rewards, and verified impact receipts.
          </p>
          {accountDeleted ? <p role="status" className="my-4 rounded-xl bg-[#eef4ee] p-4 text-sm text-[var(--brand)]">Your account has been deleted. Your sign-in access and saved profile details have been removed.</p> : null}
          <AuthTabs active="sign-in" nextPath={nextPath} />
          <form className="auth-main-form" onSubmit={submit} onChange={event => validation.clear(event.target instanceof HTMLInputElement ? event.target.name : "")} noValidate>
            <AuthField
              autoComplete="email"
              label="Email"
              name="email"
              error={validation.errors.email}
              placeholder="sarah@example.com"
              type="email"
            />
            <AuthField
              autoComplete="current-password"
              label="Password"
              name="password"
              error={validation.errors.password}
              placeholder="••••••••••"
              type="password"
            />
            <div className="remember-row">
              <label>
                <input checked={rememberMe} name="remember" onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" /> Remember me
              </label>
              <Link href={authHref("forgot-password", nextPath)}>Forgot password?</Link>
            </div>
            <AuthNotice>{error}</AuthNotice>
            <AuthButton disabled={pending}>
              {pending ? "Signing in…" : "Sign in"}
            </AuthButton>
          </form>
          <div className="auth-divider">
            <span />
            or
            <span />
          </div>
          <button
            className="auth-secondary"
            disabled={pending}
            onClick={google}
            type="button"
          >
            <GoogleMark />
            Continue with Google
          </button>
          <Link className="auth-account-link" href={authHref("sign-up", nextPath)}>New to EcoGifts? Create an account →</Link>
          <p className="auth-legal">
            Your bag stays saved while you sign in. We never share account activity.
          </p>
        </div>
      </section>
    </main>
  );
}
