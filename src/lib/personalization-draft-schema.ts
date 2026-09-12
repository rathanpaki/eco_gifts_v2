import { z } from "zod";

const number = z.number().finite();
const side = z.enum(["front", "back"]).optional();
export const personalizationDraftSchema = z.object({
  textLayers: z.array(z.object({
    id: z.string().min(1).max(128), side, text: z.string().max(120),
    x: number, y: number, fontSize: number,
    fontFamily: z.string().min(1).max(80),
    color: z.string().regex(/^#[0-9a-f]{6}$/i), rotation: number,
  })),
  imageLayers: z.array(z.object({
    id: z.string().min(1).max(128), side,
    src: z.string().max(1_000_000).regex(/^data:image\/(?:webp|png|jpeg);base64,/),
    x: number, y: number, width: number.positive(), height: number.positive(),
    scale: number.positive(), rotation: number,
  })).max(20),
  savedAt: z.string().datetime(),
  ownerId: z.string().min(1).max(128).optional(),
  customizationId: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/).optional(),
  saveRequest: z.object({ key: z.string().uuid(), fingerprint: z.string().regex(/^[a-f0-9]{64}$/) }).optional(),
});

export type PersonalizationDraft = z.infer<typeof personalizationDraftSchema>;

export function workingDraftKey(owner: string, productId: string, designId?: string) {
  return ["working", owner, productId, designId ?? "new"].map(encodeURIComponent).join(":");
}
