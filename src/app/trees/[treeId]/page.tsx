import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { TreePage } from "@/components/features/trees/tree-page";
import { getTree } from "@/services/trees.server";

type TreeRouteProps = { params: Promise<{ treeId: string }> };

export async function generateMetadata({ params }: TreeRouteProps): Promise<Metadata> {
  const { treeId } = await params;
  return {
    title: `Tree ${treeId} | EcoGifts`,
    description: "Follow an EcoGifts tree from order to planting and growth.",
    // Tree pages are shareable by link but kept out of search results.
    robots: { index: false, follow: false },
  };
}

export default async function TreeRoute({ params }: TreeRouteProps) {
  const { treeId } = await params;
  const id = decodeURIComponent(treeId).toUpperCase();
  if (!/^TREE-\d{4}-[A-Z0-9]{5,9}$/.test(id)) notFound();
  const tree = await getTree(id);
  if (!tree) notFound();
  const host = (await headers()).get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return (
    <>
      <StorefrontHeader />
      <TreePage tree={tree} pageUrl={`${protocol}://${host}/trees/${tree.treeId}`} />
    </>
  );
}
