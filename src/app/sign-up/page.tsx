import { SignUpScreen } from "@/components/features/auth/sign-up-screen-v2";
import { authDestination, safeReturnPath } from "@/lib/auth-navigation";
import { redirect } from "next/navigation";
import { optionalSession } from "@/services/server-api";

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const user = await optionalSession();
  const { next } = await searchParams;
  const nextPath = safeReturnPath(typeof next === "string" ? next : undefined);
  if (user) redirect(authDestination(user, nextPath));
  return <SignUpScreen nextPath={nextPath} />;
}
