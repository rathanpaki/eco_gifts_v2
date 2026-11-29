import { z } from "zod";

export const publicSiteSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  region: z.string(),
  country: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  description: z.string(),
  demo: z.boolean(),
});

export const adminSiteSchema = publicSiteSchema.extend({
  species: z.array(z.string()),
  visitCode: z.string().min(1),
});

export const evidencePhotoSchema = z.object({
  id: z.string().min(1),
  url: z.string().url(),
  caption: z.string(),
  takenAt: z.string().nullable(),
  siteId: z.string().nullable(),
  siteName: z.string().nullable(),
  treeIds: z.array(z.string()),
  illustrative: z.boolean(),
});

export const adminEvidencePhotoSchema = evidencePhotoSchema.extend({
  storagePath: z.string(),
  published: z.boolean(),
  createdAt: z.string(),
});

const visitStatus = z.enum(["pending", "approved", "rejected"]);

export const publicTreeSchema = z.object({
  treeId: z.string().min(1),
  status: z.enum(["pending_verification", "verified"]),
  cause: z.string(),
  species: z.string().nullable(),
  plantedDate: z.string().nullable(),
  plantedBy: z.string().nullable(),
  site: publicSiteSchema.nullable(),
  co2SequestrationKg: z.number().nullable(),
  certificateUrl: z.string().nullable(),
  timeline: z.array(z.object({
    id: z.string(),
    type: z.enum(["ordered", "planted", "verified", "update", "visit"]),
    date: z.string(),
    title: z.string(),
    note: z.string().nullable(),
  })),
  photos: z.array(evidencePhotoSchema),
  approvedVisits: z.number().int().nonnegative(),
  viewer: z.object({
    owner: z.boolean(),
    visits: z.array(z.object({ date: z.string(), status: visitStatus })),
  }),
});

export const treeVisitSchema = z.object({
  id: z.string(),
  treeId: z.string(),
  siteId: z.string(),
  siteName: z.string(),
  userId: z.string(),
  customerName: z.string().nullable(),
  customerEmail: z.string().nullable(),
  status: visitStatus,
  distanceMetres: z.number().nullable(),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
});

export type PublicSite = z.infer<typeof publicSiteSchema>;
export type AdminSite = z.infer<typeof adminSiteSchema>;
export type EvidencePhoto = z.infer<typeof evidencePhotoSchema>;
export type AdminEvidencePhoto = z.infer<typeof adminEvidencePhotoSchema>;
export type PublicTree = z.infer<typeof publicTreeSchema>;
export type TreeVisit = z.infer<typeof treeVisitSchema>;
export type VisitStatus = z.infer<typeof visitStatus>;
