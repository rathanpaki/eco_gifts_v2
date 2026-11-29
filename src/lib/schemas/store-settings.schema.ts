import { z } from "zod";

export const storeSettingsSchema = z.object({
  storeName: z.string().min(2),
  supportEmail: z.string().email(),
  storefrontActive: z.boolean(),
  // Older API versions omit it; 2 matches the store default.
  handlingDays: z.number().int().min(0).max(30).default(2),
});
