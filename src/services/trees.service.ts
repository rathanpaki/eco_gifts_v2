"use client";

import { z } from "zod";
import {
  adminEvidencePhotoSchema,
  adminSiteSchema,
  treeVisitSchema,
  type AdminEvidencePhoto,
  type AdminSite,
  type TreeVisit,
  type VisitStatus,
} from "@/lib/schemas/trees.schema";
import { apiMutation, apiResponseMessage, clientApiBaseUrl } from "@/services/client-api";

async function adminGet<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`${clientApiBaseUrl}/api${path}`, { cache: "no-store", credentials: "include" });
  if (!response.ok) throw new Error(await apiResponseMessage(response));
  return schema.parse(await response.json());
}

const json = (body: unknown): RequestInit => ({
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** Customer check-in at their tree with the code from the site sign. */
export async function checkInTree(
  treeId: string,
  input: { code: string; latitude?: number; longitude?: number },
): Promise<TreeVisit> {
  const response = await apiMutation(`/trees/${encodeURIComponent(treeId)}/visits`, { method: "POST", ...json(input) });
  return treeVisitSchema.parse(await response.json());
}

export function getPlantingSites(): Promise<AdminSite[]> {
  return adminGet("/admin/trees/sites", z.array(adminSiteSchema));
}

export function getEvidence(): Promise<AdminEvidencePhoto[]> {
  return adminGet("/admin/impact-evidence", z.array(adminEvidencePhotoSchema));
}

export async function uploadEvidence(form: FormData): Promise<AdminEvidencePhoto> {
  const response = await apiMutation("/admin/impact-evidence", { method: "POST", body: form });
  return adminEvidencePhotoSchema.parse(await response.json());
}

export async function updateEvidence(
  id: string,
  changes: { published?: boolean; illustrative?: boolean; caption?: string; treeIds?: string },
): Promise<AdminEvidencePhoto> {
  const response = await apiMutation(`/admin/impact-evidence/${encodeURIComponent(id)}`, { method: "PATCH", ...json(changes) });
  return adminEvidencePhotoSchema.parse(await response.json());
}

export async function deleteEvidence(id: string): Promise<void> {
  await apiMutation(`/admin/impact-evidence/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function getVisits(status: VisitStatus | "all"): Promise<TreeVisit[]> {
  return adminGet(`/admin/trees/visits?status=${status}`, z.array(treeVisitSchema));
}

export async function reviewVisit(id: string, status: "approved" | "rejected"): Promise<TreeVisit> {
  const response = await apiMutation(`/admin/trees/visits/${encodeURIComponent(id)}`, { method: "PATCH", ...json({ status }) });
  return treeVisitSchema.parse(await response.json());
}

export async function addGrowthUpdate(treeId: string, input: { note: string; heightCm?: number }): Promise<void> {
  await apiMutation(`/admin/trees/${encodeURIComponent(treeId)}/updates`, { method: "POST", ...json(input) });
}
