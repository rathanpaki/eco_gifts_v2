import { z } from "zod";

const text = (label: string, max: number) => z.string().trim()
  .min(2, `Enter ${label} (at least 2 characters).`)
  .max(max, `Use no more than ${max} characters.`);
const phone = z.string().trim().regex(/^\+?[0-9 ()-]{7,24}$/, "Enter a valid phone number, including the country code.");

export const addressInputSchema = z.object({
  label: text("an address label", 40),
  fullName: text("the recipient’s name", 100),
  line1: text("the street address", 160),
  line2: z.string().trim().max(160).optional(),
  city: text("the city", 100),
  region: z.string().trim().max(80).optional(),
  postalCode: text("the postcode", 30),
  country: text("the country", 80),
  countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use a two-letter country code, such as GB."),
  phone,
  primary: z.boolean(),
});

export const profileInputSchema = z.object({
  displayName: text("your full name", 100),
  phone: z.union([z.literal(""), phone]).transform(value => value || undefined),
});
