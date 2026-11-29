"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Trash2, Upload } from "lucide-react";
import { StoreImage as Image } from "@/components/ui/store-image";
import { shouldBypassImageOptimization } from "@/lib/image-source";
import { useDeleteEvidence, useEvidence, usePlantingSites, useUpdateEvidence, useUploadEvidence } from "@/hooks/use-admin-trees";
import { ImpactSubnav } from "./impact-subnav";

const input = "mt-2 min-h-11 w-full rounded-xl border border-[#d9d5ca] bg-white px-3 text-sm font-normal";

/**
 * Proof photos for the Sustainability page, home page and tree pages.
 * Every upload must say whether it is a real planting photo or an
 * illustrative sample, and sample photos are always labelled publicly.
 */
export function EvidenceManager() {
  const evidence = useEvidence();
  const sites = usePlantingSites();
  const upload = useUploadEvidence();
  const update = useUpdateEvidence();
  const remove = useDeleteEvidence();
  const [kind, setKind] = useState<"real" | "illustrative" | "">("");
  const [message, setMessage] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    form.delete("kind"); // UI-only radio; the API receives `illustrative`.
    form.set("illustrative", String(kind === "illustrative"));
    form.set("published", String(form.get("published") === "on"));
    if (!form.get("siteId")) form.delete("siteId");
    if (!form.get("takenAt")) form.delete("takenAt");
    setMessage(undefined);
    await upload.mutateAsync(form);
    formElement.reset();
    setKind("");
    setMessage("Photo uploaded.");
  }

  return (
    <section className="flex min-h-screen w-full max-w-[1200px] flex-col gap-6 bg-[#f2efe7] px-6 py-10 text-[#252a26] lg:px-12">
      <header>
        <p className="text-[10px] font-semibold uppercase text-[#3d5540]">Impact reports</p>
        <h1 className="serif mt-1 text-[35px] leading-none">Proof photos</h1>
        <p className="mt-2 max-w-2xl text-xs text-[#616861]">
          Photos shown on the Sustainability page, the home page and each tree’s page. Photos are resized automatically.
        </p>
      </header>
      <ImpactSubnav />

      <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="grid gap-4 rounded-2xl bg-[#faf8f3] p-5 lg:grid-cols-2">
        <label className="block text-sm font-semibold lg:col-span-2">
          Photo
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required className={`${input} py-2`} />
        </label>
        <label className="block text-sm font-semibold lg:col-span-2">
          Caption
          <input name="caption" required minLength={3} maxLength={200} placeholder="Planting English oaks along the meadow hedge" className={input} />
        </label>
        <label className="block text-sm font-semibold">
          Planting site
          <select name="siteId" className={input} defaultValue="">
            <option value="">No specific site</option>
            {sites.data?.map((site) => <option key={site.id} value={site.id}>{site.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Date taken
          <input name="takenAt" type="date" className={input} />
        </label>
        <label className="block text-sm font-semibold lg:col-span-2">
          Tree IDs in this photo (optional)
          <textarea name="treeIds" rows={2} maxLength={1200} placeholder="TREE-2026-AB12CD34X, TREE-2026-…" className={`${input} py-2`} />
          <span className="mt-1 block text-xs font-normal text-[#727970]">These trees show the photo first on their page.</span>
        </label>
        <fieldset className="grid gap-2 lg:col-span-2">
          <legend className="text-sm font-semibold">What kind of photo is this?</legend>
          <label className="flex items-start gap-2 text-sm">
            <input type="radio" name="kind" required checked={kind === "real"} onChange={() => setKind("real")} className="mt-0.5 accent-[#3d5540]" />
            <span><strong>Real photo</strong> from an EcoGifts planting</span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="radio" name="kind" required checked={kind === "illustrative"} onChange={() => setKind("illustrative")} className="mt-0.5 accent-[#3d5540]" />
            <span><strong>Illustrative / sample photo</strong>: shown with an “Illustrative photo” label so customers are never misled</span>
          </label>
        </fieldset>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input name="published" type="checkbox" defaultChecked className="size-4 accent-[#3d5540]" /> Publish now
        </label>
        <div className="flex items-center justify-end gap-3">
          {message ? <span role="status" className="text-sm text-[#3d5540]">{message}</span> : null}
          {upload.error ? <span role="alert" className="text-sm text-red-700">{upload.error.message}</span> : null}
          <button type="submit" disabled={upload.isPending || !kind} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3d5540] px-5 text-sm font-semibold text-white disabled:opacity-50">
            <Upload aria-hidden="true" size={16} /> {upload.isPending ? "Uploading…" : "Upload photo"}
          </button>
        </div>
      </form>

      {evidence.isPending ? <p className="text-sm text-[#616861]">Loading photos…</p> : null}
      {evidence.error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{evidence.error.message}</p> : null}
      {evidence.data && !evidence.data.length ? (
        <p className="rounded-2xl bg-[#faf8f3] p-6 text-sm text-[#616861]">No proof photos yet. Upload the first one above.</p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {evidence.data?.map((photo) => (
          <li key={photo.id} className="overflow-hidden rounded-2xl bg-[#faf8f3]">
            <div className="relative aspect-[4/3] bg-[#e9e5da]">
              <Image src={photo.url} alt={photo.caption} fill sizes="(min-width: 1024px) 33vw, 50vw" unoptimized={shouldBypassImageOptimization(photo.url)} className="object-cover" />
            </div>
            <div className="grid gap-2 p-3">
              <p className="text-sm font-semibold">{photo.caption}</p>
              <p className="text-xs text-[#727970]">
                {[photo.siteName, photo.takenAt?.slice(0, 10), photo.treeIds.length ? `${photo.treeIds.length} tree(s)` : null].filter(Boolean).join(" · ") || "No site or date"}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold uppercase">
                <span className={`rounded-full px-2 py-1 ${photo.published ? "bg-[#eef4ee] text-[#3d5540]" : "bg-[#ece8de] text-[#616861]"}`}>{photo.published ? "Published" : "Hidden"}</span>
                {photo.illustrative ? <span className="rounded-full bg-[#f6efe2] px-2 py-1 text-[#8a6a2f]">Illustrative</span> : <span className="rounded-full bg-[#eef4ee] px-2 py-1 text-[#3d5540]">Real photo</span>}
              </div>
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ id: photo.id, changes: { published: !photo.published } })}
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#d9d5ca] bg-white text-xs font-semibold"
                >
                  {photo.published ? <EyeOff aria-hidden="true" size={14} /> : <Eye aria-hidden="true" size={14} />}
                  {photo.published ? "Hide" : "Publish"}
                </button>
                <button
                  type="button"
                  aria-label={`Delete photo: ${photo.caption}`}
                  disabled={remove.isPending}
                  onClick={() => { if (window.confirm("Delete this photo permanently?")) remove.mutate(photo.id); }}
                  className="grid min-h-9 w-10 place-items-center rounded-lg border border-[#e7c9c5] bg-white text-red-700"
                >
                  <Trash2 aria-hidden="true" size={15} />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
