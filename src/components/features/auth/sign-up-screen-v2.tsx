"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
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
import { signInWithGoogle, signUp, signUpSchema } from "@/services/auth.service";
import type { SessionUser } from "@/types/auth";
import { GoogleMark } from "./google-mark";
import { authDestination, authHref } from "@/lib/auth-navigation";
import { useFormValidation } from "@/hooks/use-form-validation";

export function SignUpScreen({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { error, pending, run } = useAuthAction();
  const validation = useFormValidation();
  const terms = useRef<HTMLInputElement>(null);
  const [accepted, setAccepted] = useState(false);
  const [termsError, setTermsError] = useState<string>();
  const finish = (user: SessionUser) => {
    queryClient.clear();
    router.replace(authDestination(user, nextPath));
    router.refresh();
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const data = validation.validate(signUpSchema, { ...values, marketingOptIn: false }, event.currentTarget);
    if (!accepted) {
      setTermsError("Accept the Terms and Privacy Policy to continue.");
      if (data) terms.current?.focus();
      return;
    }
    setTermsError(undefined);
    if (!data) return;
    const created = await run(() => signUp(data));
    if (created) finish(created);
  };
  const google = async () => {
    if (!accepted) {
      setTermsError("Accept the Terms and Privacy Policy to continue.");
      terms.current?.focus();
      return;
    }
    const user = await run(signInWithGoogle);
    if (user) finish(user);
  };
  return (
    <main className="sign-in-layout">
      <AuthSplitBrand />
      <section className="auth-split-panel">
        <AuthLogo />
        <div className="auth-form-content auth-form-content--signup">
          <h1 className="serif">Create your account</h1>
          <p className="auth-lead">
            Save addresses, track gifts, and keep verified impact receipts
            together.
          </p>
          <AuthTabs active="sign-up" nextPath={nextPath} />
          <form className="auth-main-form" onSubmit={submit} onChange={event => validation.clear(event.target instanceof HTMLInputElement ? event.target.name : "")} noValidate>
            <AuthField
              autoComplete="name"
              label="Full name"
              name="fullName"
              error={validation.errors.fullName}
              placeholder="Sarah James"
            />
            <AuthField
              autoComplete="email"
              label="Email address"
              name="email"
              error={validation.errors.email}
              placeholder="sarah@example.com"
              type="email"
            />
            <AuthField
              autoComplete="new-password"
              label="Create password"
              name="password"
              error={validation.errors.password}
              hint="Use at least 12 characters, including a number."
              placeholder="••••••••••••"
              type="password"
            />
            <div className="terms-row">
              <label>
                <input
                  ref={terms}
                  aria-invalid={Boolean(termsError)}
                  aria-describedby={termsError ? "terms-error" : undefined}
                  checked={accepted}
                  onChange={(event) => { setAccepted(event.target.checked); setTermsError(undefined); }}
                  type="checkbox"
                />
                I agree to the Terms and Privacy Policy
              </label>
              <span>Marketing emails optional</span>
            </div>
            {termsError ? <p id="terms-error" role="alert" className="text-sm text-red-700">{termsError}</p> : null}
            <AuthNotice>{error}</AuthNotice>
            <AuthButton disabled={pending}>
              {pending ? "Creating account…" : "Create account"}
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
          <p className="auth-legal">
            Already have an account? <Link href={authHref("sign-in", nextPath)}>Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
