import { ExternalLink, MapPin } from "lucide-react";
import type { PublicSite } from "@/lib/schemas/trees.schema";

/** OpenStreetMap embed: free, no API key, no tracking scripts on our pages. */
export function TreeMap({ site }: { site: PublicSite }) {
  const { latitude: lat, longitude: lng } = site;
  const bbox = [lng - 0.02, lat - 0.012, lng + 0.02, lat + 0.012].map((value) => value.toFixed(5)).join(",");
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const open = `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lng.toFixed(5)}#map=14/${lat.toFixed(5)}/${lng.toFixed(5)}`;
  return (
    <section aria-labelledby="tree-site-title" className="glass-panel overflow-hidden rounded-[22px]">
      <iframe
        title={`Map of ${site.name}`}
        src={embed}
        loading="lazy"
        className="block h-[260px] w-full border-0 sm:h-[320px]"
        referrerPolicy="no-referrer"
      />
      <div className="p-4 sm:p-5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[var(--brand)]">
          <MapPin aria-hidden="true" size={14} /> Planting site
        </p>
        <h2 id="tree-site-title" className="serif mt-2 text-2xl">{site.name}</h2>
        <p className="text-sm text-[var(--muted)]">{site.region}, {site.country}</p>
        <p className="mt-3 text-sm leading-6">{site.description}</p>
        {site.demo ? (
          <p className="mt-3 rounded-xl bg-[var(--subtle)] px-3 py-2 text-xs text-[var(--muted)]">
            Demo planting site: the region is real, the pin is approximate (EcoGifts college project).
          </p>
        ) : null}
        <a href={open} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)]">
          Open in OpenStreetMap <ExternalLink aria-hidden="true" size={14} />
        </a>
      </div>
    </section>
  );
}
