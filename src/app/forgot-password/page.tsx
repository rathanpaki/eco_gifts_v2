import { ForgotPasswordScreen } from "@/components/features/auth/forgot-password-screen-v2";

import { safeReturnPath } from "@/lib/auth-navigation";

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { next } = await searchParams;
  return <ForgotPasswordScreen nextPath={safeReturnPath(typeof next === "string" ? next : undefined)} />;
}
