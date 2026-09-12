"use client";

import { useCurrentSession } from "./use-current-session";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getGiftPreferences,
  updateGiftPreferences,
} from "@/services/account-profile.service";

export const giftPreferencesKey = ["gift-preferences"] as const;

export function useGiftPreferences() {
  const session = useCurrentSession();
  const query = useQuery({
    enabled: Boolean(session.data),
    queryKey: giftPreferencesKey,
    queryFn: getGiftPreferences,
    staleTime: 30_000,
  });
  return {
    ...query,
    isPending: session.isPending || (Boolean(session.data) && query.isPending),
    isError: query.isError || session.isError,
    error: query.error ?? session.error,
    refetch: async () => {
      if (!session.data) await session.refetch();
      return query.refetch();
    },
  };
}

export function useUpdateGiftPreferences() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateGiftPreferences,
    onSuccess: (preferences) => {
      client.setQueryData(giftPreferencesKey, preferences);
      void client.invalidateQueries({ queryKey: ["account-notifications"] });
      toast.success("Gift preferences saved", { description: "Your packaging and card style are ready for your next gift." });
    },
  });
}
