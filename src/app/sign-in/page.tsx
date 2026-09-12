import { SignInScreen } from "@/components/features/auth/sign-in-screen-v2";
import { authDestination, safeReturnPath } from "@/lib/auth-navigation";
import { redirect } from "next/navigation";
import { optionalSession } from "@/services/server-api";

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const user = await optionalSession();
  const { next, accountDeleted } = await searchParams;
  const nextPath = safeReturnPath(typeof next === "string" ? next : undefined);
  if (user) redirect(authDestination(user, nextPath));
  return (
    <SignInScreen accountDeleted={accountDeleted === "true"} nextPath={nextPath} />
  );
}
