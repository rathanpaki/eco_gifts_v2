import { ContentSkeleton } from "@/components/ui/skeleton";

// Inside the account frame: header and sidebar stay put while the page loads.
export default function AccountLoading() {
  return <ContentSkeleton label="Loading your account" />;
}
