import { StoreImage as Image } from "@/components/ui/store-image";
import { shouldBypassImageOptimization } from "@/lib/image-source";
import type { EvidencePhoto } from "@/lib/schemas/trees.schema";

/**
 * Proof photos uploaded by the EcoGifts team. Sample images are always
 * captioned as illustrative so they are never mistaken for real evidence.
 */
export function EvidenceGallery({ photos, columns = 3 }: { photos: EvidencePhoto[]; columns?: 2 | 3 | 4 }) {
  const grid = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`grid gap-4 ${grid}`}>
      {photos.map((photo) => (
        <li key={photo.id}>
          <figure className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-white">
            <div className="relative aspect-[4/3] bg-[var(--subtle)]">
              <Image
                src={photo.url}
                alt={photo.caption}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                unoptimized={shouldBypassImageOptimization(photo.url)}
                className="object-cover"
              />
              {photo.illustrative ? (
                <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Illustrative photo
                </span>
              ) : null}
            </div>
            <figcaption className="p-3">
              <p className="text-sm font-semibold leading-5">{photo.caption}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {[photo.siteName, photo.takenAt ? new Date(photo.takenAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null]
                  .filter(Boolean)
                  .join(" · ")}
                {photo.treeIds.length ? ` · ${photo.treeIds.length} tree${photo.treeIds.length === 1 ? "" : "s"}` : ""}
              </p>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
