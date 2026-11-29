"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addGrowthUpdate,
  deleteEvidence,
  getEvidence,
  getPlantingSites,
  getVisits,
  reviewVisit,
  updateEvidence,
  uploadEvidence,
} from "@/services/trees.service";
import type { VisitStatus } from "@/lib/schemas/trees.schema";

const evidenceKey = ["admin", "impact-evidence"] as const;
const visitsKey = ["admin", "tree-visits"] as const;

export function usePlantingSites() {
  return useQuery({ queryKey: ["admin", "planting-sites"], queryFn: getPlantingSites, staleTime: 10 * 60_000 });
}

export function useEvidence() {
  return useQuery({ queryKey: evidenceKey, queryFn: getEvidence, staleTime: 15_000 });
}

export function useUploadEvidence() {
  const client = useQueryClient();
  return useMutation({ mutationFn: uploadEvidence, onSuccess: () => client.invalidateQueries({ queryKey: evidenceKey }) });
}

export function useUpdateEvidence() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; changes: Parameters<typeof updateEvidence>[1] }) => updateEvidence(input.id, input.changes),
    onSuccess: () => client.invalidateQueries({ queryKey: evidenceKey }),
  });
}

export function useDeleteEvidence() {
  const client = useQueryClient();
  return useMutation({ mutationFn: deleteEvidence, onSuccess: () => client.invalidateQueries({ queryKey: evidenceKey }) });
}

export function useVisits(status: VisitStatus | "all") {
  return useQuery({ queryKey: [...visitsKey, status], queryFn: () => getVisits(status), staleTime: 15_000 });
}

export function useReviewVisit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: "approved" | "rejected" }) => reviewVisit(input.id, input.status),
    onSuccess: () => client.invalidateQueries({ queryKey: visitsKey }),
  });
}

export function useGrowthUpdate() {
  return useMutation({
    mutationFn: (input: { treeId: string; note: string; heightCm?: number }) =>
      addGrowthUpdate(input.treeId, { note: input.note, ...(input.heightCm ? { heightCm: input.heightCm } : {}) }),
  });
}
