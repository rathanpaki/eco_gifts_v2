"use client";

import { useState } from "react";
import { useDiscardChanges } from "@/hooks/use-discard-changes";
import { useCurrentSession } from "@/hooks/use-current-session";
import { ModalPortal } from "@/components/ui/modal-portal";
import { useGiftPreferences } from "@/hooks/use-gift-preferences";
import { useCanvasCustomizer } from "@/hooks/use-canvas-customizer";
import { usePersonalizationRecovery } from "@/hooks/use-personalization-recovery";
import { usePersonalizationSave } from "@/hooks/use-personalization-save";
import { useAddWishlistProduct } from "@/hooks/use-wishlist";
import { loadPersonalizationDraft } from "@/lib/personalization-draft-storage";
import { workingDraftKey } from "@/lib/personalization-draft-schema";
import type { SavedCustomization } from "@/types/customizer.types";
import { PersonalizerCanvasPreview } from "./personalizer-canvas-preview";
import { PersonalizerImageLayers } from "./personalizer-image-layers";
import { PersonalizerProgress } from "./personalizer-progress";
import { PersonalizerTextLayers } from "./personalizer-text-layers";

interface CustomizerModalProps {
  imageUrl?: string; initial?: SavedCustomization | null; productId: string; productName: string;
  onClose: () => void; onApply: (customization: SavedCustomization) => void | Promise<void>;
}

export function CustomizerModal(props: CustomizerModalProps) {
  const session = useCurrentSession();
  if (session.data) return <CustomizerEditor {...props} owner={session.data.uid} key={session.data.uid} />;
  return <ModalPortal onClose={props.onClose}><section role="dialog" aria-modal="true" aria-labelledby="personalizer-loading-title" className="fixed inset-0 z-[70] grid content-center justify-items-center gap-4 bg-[var(--page)] p-6">
    <h1 id="personalizer-loading-title" className="serif text-2xl">{session.isPending ? "Opening your personalization" : "We could not open your account"}</h1>
    {!session.isPending ? <button type="button" onClick={() => void session.refetch()} className="premium-action min-h-11 px-5">Try again</button> : null}
    <button type="button" onClick={props.onClose} className="premium-action min-h-11 px-5">Back to product</button>
  </section></ModalPortal>;
}

function CustomizerEditor(props: CustomizerModalProps & { owner: string }) {
  const key = workingDraftKey(props.owner, props.productId, props.initial?.id);
  const [working] = useState(() => loadPersonalizationDraft(key));
  const [draft] = useState(() => working ?? (props.initial ? loadPersonalizationDraft(props.initial.id) : null));
  const preferences = useGiftPreferences();
  const editor = useCanvasCustomizer(props.initial?.design, draft, preferences.data?.cardStyle, Boolean(working));
  const recovery = usePersonalizationRecovery(key, editor.textLayers, editor.imageLayers, editor.dirty, editor.ready, Boolean(working));
  const wishlist = useAddWishlistProduct();
  const saving = usePersonalizationSave({
    productId: props.productId, initialId: props.initial?.id ?? working?.customizationId,
    texts: editor.textLayers, images: editor.imageLayers, ready: editor.ready,
    exportPNG: editor.exportPNG, persist: recovery.persist, clear: recovery.clear,
    apply: async (saved, target) => {
      if (target === "wishlist") { await wishlist.mutateAsync({ productId: props.productId, customizationId: saved.id }); props.onClose(); }
      else await props.onApply(saved);
    },
  });
  const { pending, destination } = saving;
  const confirmLeave = useDiscardChanges(editor.dirty, "personalization", pending, recovery.clear);
  const close = () => { void confirmLeave(props.onClose); };
  const error = saving.error ?? recovery.error ?? editor.recoveryError;
  const hasContent = editor.textLayers.some(layer => layer.text.trim()) || editor.imageLayers.length > 0;
  return (
    <ModalPortal onClose={close} pending={pending}>
      <div className="personalizer-dialog fixed inset-0 z-[70] h-[100dvh] overflow-y-auto overscroll-contain bg-[var(--page)]" role="dialog" aria-modal="true" aria-labelledby="personalizer-title">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-[var(--page)]/95 px-5 py-3 backdrop-blur-md">
          <span className="serif text-xl">EcoGifts</span><button type="button" className="premium-action min-h-11 rounded-xl border border-[var(--line)] px-4 py-2 text-sm" disabled={pending} onClick={close}>Back to product</button>
        </div>
        <main className="px-5 pb-[52px] pt-5 sm:px-8 sm:pt-9 lg:px-[72px]"><div className="mx-auto max-w-[1296px]">
          <header className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1"><p className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] lg:block">Make it yours</p><h1 id="personalizer-title" className="serif mt-2 text-[34px] leading-none sm:text-[clamp(36px,4vw,40px)]">Every gift tells your story</h1><p className="mt-3 text-sm leading-5 text-[var(--muted)]">Add any text or images you want. Your preview updates as you edit.</p></div><PersonalizerProgress />
          </header>
          <p role="status" className="mt-4 text-xs leading-5 text-[var(--brand)]">{editor.ready ? recovery.message : "Preparing your design images. Please keep this page open."}</p>
          {error ? <p className="mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
          <fieldset disabled={pending || !editor.ready} className="mt-5 grid min-w-0 items-start gap-6 xl:mt-[30px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-10">
            <div className="order-2 min-w-0 xl:order-1">
              <PersonalizerTextLayers layers={editor.visibleTextLayers} activeId={editor.activeType === "text" ? editor.activeId : null} onAdd={editor.addTextLayer} onRemove={editor.removeTextLayer} onSelect={id => editor.select(id, "text")} onUpdate={editor.updateTextLayer} />
              <PersonalizerImageLayers layers={editor.visibleImageLayers} activeId={editor.activeType === "image" ? editor.activeId : null} error={editor.imageError} onRemove={editor.removeImageLayer} onSelect={id => editor.select(id, "image")} onUpdate={editor.updateImageLayer} onUpload={editor.uploadImage} />
              <div className="mt-4 flex gap-3">
                <button type="button" disabled={!hasContent || pending} onClick={() => void saving.save("wishlist")} className="premium-secondary h-11 rounded-xl px-[18px] text-sm font-semibold disabled:opacity-50">{destination === "wishlist" ? "Saving..." : "Save for later"}</button>
                <button type="button" disabled={!hasContent || pending} onClick={() => void saving.save("cart")} className="premium-action h-11 flex-1 rounded-xl bg-[var(--brand)] px-[22px] text-sm font-semibold text-white disabled:opacity-50">{destination === "cart" ? "Saving personalization..." : "Review personalization"}</button>
              </div>
              <button type="button" onClick={close} className="premium-tertiary mt-3 min-h-11 w-full rounded-xl px-4 text-xs font-semibold">Return to product without saving</button>
            </div>
            <div className="order-1 min-w-0 xl:order-2" inert={pending || !editor.ready}><PersonalizerCanvasPreview side={editor.side} onSideChange={editor.setSide} canvasRef={editor.canvasRef} onMouseDown={editor.handleMouseDown} onMouseMove={editor.handleMouseMove} onMouseUp={editor.handleMouseUp} /></div>
          </fieldset>
        </div></main>
      </div>
    </ModalPortal>
  );
}
