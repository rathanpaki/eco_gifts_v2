"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { exportPersonalizationProof } from "@/lib/personalization-proof";
import { drawCustomizerCanvas } from "@/lib/customizer-canvas";
import { CUSTOMIZATION_IMAGE_MAX_MB, imageUploadError } from "@/lib/image-upload";
import { personalizationImageDataUrl } from "@/lib/personalization-image-blob";
import type { PersonalizationDraft } from "@/lib/personalization-draft-storage";
import type { CustomizationDesign, ImageLayer, LayerType, TextLayer } from "@/types/customizer.types";

export function useCanvasCustomizer(
  initial?: CustomizationDesign,
  draft?: PersonalizationDraft | null,
  cardStyle = "elegant",
  initiallyDirty = false,
) {
  const [dirty, setDirty] = useState(initiallyDirty);
  const [side, setSide] = useState<"front" | "back">("front");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageUrls = useRef(new Map<string, string>());
  const dragStart = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);
  const [textLayers, setTextLayers] = useState<TextLayer[]>(() =>
    draft?.textLayers.map((layer) => ({ ...layer })) ??
    initial?.textLayers.map((layer) => ({ ...layer, id: crypto.randomUUID() })) ??
    [],
  );
  const [imageLayers, setImageLayers] = useState<ImageLayer[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<LayerType>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState<string>();
  const [imagesReady, setImagesReady] = useState(!draft?.imageLayers.length);
  const [uploadCount, setUploadCount] = useState(0);
  const uploads = useRef(0);
  const missingImages = !draft && Boolean(initial?.imageLayers.length);
  const draw = useCallback((exporting = false) => { if (canvasRef.current) drawCustomizerCanvas(canvasRef.current, { textLayers: textLayers.filter(layer => (layer.side ?? "front") === side), imageLayers: imageLayers.filter(layer => (layer.side ?? "front") === side), activeId, activeType }, exporting); }, [textLayers, imageLayers, activeId, activeType, side]);
  useEffect(() => draw(), [draw]);
  useEffect(() => {
    const layers = draft?.imageLayers ?? [];
    if (!layers.length) return;
    let cancelled = false;
    Promise.all(
      layers.map(async (layer) => {
        const image = await loadImage(layer.src);
        return { ...layer, imageElement: image } satisfies ImageLayer;
      }),
    )
      .then((loaded) => { if (!cancelled) { setImageLayers(loaded); setImagesReady(true); } })
      .catch(() => { if (!cancelled) setImageError("A saved design image could not be restored."); });
    return () => { cancelled = true; };
  }, [draft]);
  useEffect(() => () => { imageUrls.current.forEach((url) => URL.revokeObjectURL(url)); imageUrls.current.clear(); }, []);
  function addTextLayer() {
    setDirty(true);
    const offset = (textLayers.length % 6) * 18;
    const layer: TextLayer = { side, id: crypto.randomUUID(), text: "", x: 200, y: 120 + offset, fontSize: 22, fontFamily: cardStyle === "modern" ? "Inter" : cardStyle === "script" ? "cursive" : cardStyle === "classic" ? "Playfair Display" : "DM Serif Display", color: "#49674E", rotation: 0 };
    setTextLayers((current) => [...current, layer]); select(layer.id, "text");
  }
  function updateTextLayer(id: string, updates: Partial<TextLayer>) { setDirty(true); setTextLayers((current) => current.map((layer) => layer.id === id ? { ...layer, ...updates } : layer)); }
  function removeTextLayer(id: string) { setDirty(true); setTextLayers((current) => current.filter((layer) => layer.id !== id)); if (activeId === id) select(null, null); }
  function uploadImage(file: File) {
    setImageError(undefined);
    const uploadError = imageUploadError(file, CUSTOMIZATION_IMAGE_MAX_MB, "customization image");
    if (uploadError) { setImageError(uploadError); return; }
    if (!imagesReady || imageLayers.length + uploads.current >= 20) { setImageError("Wait for images to load. A design can contain up to 20 images."); return; }
    setDirty(true); uploads.current += 1; setUploadCount(uploads.current);
    const id = crypto.randomUUID(); const url = URL.createObjectURL(file); imageUrls.current.set(id, url);
    void personalizationImageDataUrl(url).then(async src => {
      const image = await loadImage(src);
      if (!imageUrls.current.has(id)) return;
      const ratio = Math.min(150 / image.width, 150 / image.height, 1);
      const layer: ImageLayer = { side, id, src, x: 200, y: 145, width: image.width * ratio, height: image.height * ratio, scale: 1, rotation: 0, imageElement: image };
      setImageLayers(current => [...current, layer]); select(id, "image");
    }).catch(() => setImageError("The selected image could not be decoded. Please choose another image.")).finally(() => {
      URL.revokeObjectURL(url); imageUrls.current.delete(id); uploads.current -= 1; setUploadCount(uploads.current);
    });
  }
  function updateImageLayer(id: string, updates: Partial<ImageLayer>) { setDirty(true); setImageLayers((current) => current.map((layer) => layer.id === id ? { ...layer, ...updates } : layer)); }
  function removeImageLayer(id: string) { setDirty(true); const url = imageUrls.current.get(id); if (url) URL.revokeObjectURL(url); imageUrls.current.delete(id); setImageLayers((current) => current.filter((layer) => layer.id !== id)); if (activeId === id) select(null, null); }
  function select(id: string | null, type: LayerType) { setActiveId(id); setActiveType(type); }
  function handleMouseDown(event: React.MouseEvent<HTMLCanvasElement>) {
    const point = canvasPoint(event, canvasRef.current); if (!point) return;
    const text = textLayers.filter(layer => (layer.side ?? "front") === side).reverse().find((layer) => Math.abs(point.x - layer.x) < 90 && Math.abs(point.y - layer.y) < 28);
    const image = imageLayers.filter(layer => (layer.side ?? "front") === side).reverse().find((layer) => Math.abs(point.x - layer.x) <= layer.width * layer.scale / 2 + 10 && Math.abs(point.y - layer.y) <= layer.height * layer.scale / 2 + 10);
    const layer = text ?? image; const type: LayerType = text ? "text" : image ? "image" : null; select(layer?.id ?? null, type);
    if (layer) { setIsDragging(true); dragStart.current = { x: point.x, y: point.y, origX: layer.x, origY: layer.y }; }
  }
  function handleMouseMove(event: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDragging || !dragStart.current || !activeId) return; const point = canvasPoint(event, canvasRef.current); if (!point) return;
    const x = clamp(dragStart.current.origX + point.x - dragStart.current.x, 0, 400); const y = clamp(dragStart.current.origY + point.y - dragStart.current.y, 0, 300);
    if (activeType === "text") updateTextLayer(activeId, { x, y }); else if (activeType === "image") updateImageLayer(activeId, { x, y });
  }
  async function exportPNG(): Promise<Blob> { return exportPersonalizationProof(textLayers, imageLayers); }
  return { ready: imagesReady && uploadCount === 0 && !missingImages, recoveryError: missingImages ? "This saved design has editable images in another browser. Reopen it in the browser where it was created to keep those images unchanged." : undefined, dirty, side, setSide: (value: "front" | "back") => { setSide(value); select(null, null); }, visibleTextLayers: textLayers.filter(layer => (layer.side ?? "front") === side), visibleImageLayers: imageLayers.filter(layer => (layer.side ?? "front") === side), canvasRef, textLayers, imageLayers, imageError, activeId, activeType, activeTextLayer: textLayers.find((layer) => layer.id === activeId) ?? null, activeImageLayer: imageLayers.find((layer) => layer.id === activeId) ?? null, addTextLayer, updateTextLayer, removeTextLayer, uploadImage, updateImageLayer, removeImageLayer, select, handleMouseDown, handleMouseMove, handleMouseUp: () => setIsDragging(false), exportPNG };
}
function canvasPoint(event: React.MouseEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement | null) { if (!canvas) return null; const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }; }
function clamp(value: number, minimum: number, maximum: number) { return Math.min(maximum, Math.max(minimum, value)); }
function loadImage(src: string): Promise<HTMLImageElement> { return new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = src; }); }
