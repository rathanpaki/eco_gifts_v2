"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCustomization,
  getCustomization,
  updateCustomization,
} from "@/services/customization.service";

export function useCreateCustomization() {
  const client = useQueryClient();
  return useMutation({ mutationFn: createCustomization, onSuccess: saved => client.setQueryData(["customization", saved.id], saved) });
}

export function useUpdateCustomization() {
  const client = useQueryClient();
  return useMutation({ mutationFn: updateCustomization, onSuccess: saved => {
    client.setQueryData(["customization", saved.id], saved);
    void client.invalidateQueries({ queryKey: ["cart"] });
    void client.invalidateQueries({ queryKey: ["wishlist"] });
  } });
}

export function useCustomization(id?: string) {
  return useQuery({
    queryKey: ["customization", id],
    queryFn: () => getCustomization(id!),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}
