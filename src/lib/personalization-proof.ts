import { drawCustomizerCanvas } from "./customizer-canvas";
import type { ImageLayer, TextLayer } from "@/types/customizer.types";

export async function exportPersonalizationProof(textLayers: TextLayer[], imageLayers: ImageLayer[]): Promise<Blob> {
  const hasBack = [...textLayers, ...imageLayers].some(layer => layer.side === "back");
  const proof = document.createElement("canvas");
  proof.width = hasBack ? 800 : 400; proof.height = 300;
  const context = proof.getContext("2d");
  if (!context) throw new Error("The design preview could not be created.");
  for (const [index, side] of (hasBack ? ["front", "back"] : ["front"]).entries()) {
    const panel = document.createElement("canvas");
    panel.width = 400; panel.height = 300;
    drawCustomizerCanvas(panel, {
      textLayers: textLayers.filter(layer => (layer.side ?? "front") === side),
      imageLayers: imageLayers.filter(layer => (layer.side ?? "front") === side),
      activeId: null, activeType: null,
    }, true);
    context.drawImage(panel, index * 400, 0);
  }
  return new Promise((resolve, reject) => proof.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error("Your preview could not be saved.")), "image/png"));
}
