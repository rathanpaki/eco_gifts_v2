import { ContentSkeleton } from "@/components/ui/skeleton";

// Inside the admin frame: the sidebar stays put while the next page loads.
export default function AdminLoading() {
  return <ContentSkeleton label="Loading admin page" rows={2} />;
}
