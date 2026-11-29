import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";
import { evidencePhotoSchema, publicTreeSchema, type EvidencePhoto, type PublicTree } from "@/lib/schemas/trees.schema";
import { serverApiBaseUrl } from "@/services/server-api";

const sessionCookieName = process.env.SESSION_COOKIE_NAME ?? "session";

/**
 * Public tree page data. The session cookie is forwarded when present so the
 * owner also sees their own check-ins; everyone else gets the public view.
 * Returns null for unknown Tree IDs.
 */
export async function getTree(treeId: string): Promise<PublicTree | null> {
  const session = (await cookies()).get(sessionCookieName)?.value;
  const response = await fetch(`${serverApiBaseUrl}/api/trees/${encodeURIComponent(treeId)}`, {
    cache: "no-store",
    headers: session ? { Cookie: `${sessionCookieName}=${encodeURIComponent(session)}` } : {},
  });
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok) throw new Error("The tree could not be loaded.");
  return publicTreeSchema.parse(await response.json());
}

/** Published proof photos; an unavailable API simply shows none. */
export async function getEvidencePhotos(limit = 12): Promise<EvidencePhoto[]> {
  try {
    const response = await fetch(`${serverApiBaseUrl}/api/impact-evidence?limit=${limit}`, { cache: "no-store" });
    if (!response.ok) return [];
    const result = z.array(evidencePhotoSchema).safeParse(await response.json());
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}
