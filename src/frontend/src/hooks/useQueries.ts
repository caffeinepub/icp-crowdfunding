import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CampaignView } from "../backend.d";
import { useActor } from "./useActor";

export function useGetCampaigns() {
  const { actor, isFetching } = useActor();
  return useQuery<CampaignView[]>({
    queryKey: ["campaigns"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCampaigns();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCampaign(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<CampaignView>({
    queryKey: ["campaign", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) throw new Error("No actor or id");
      return actor.getCampaign(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useCreateCampaign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      goalAmount: bigint;
      deadline: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createCampaign(
        params.title,
        params.description,
        params.goalAmount,
        params.deadline,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Campaign created successfully!");
    },
    onError: (err: unknown) => {
      toast.error(
        `Failed to create campaign: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    },
  });
}

export function useContributeToCampaign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { campaignId: bigint; amount: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.contributeToCampaign(params.campaignId, params.amount);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({
        queryKey: ["campaign", variables.campaignId.toString()],
      });
      toast.success("Contribution successful!");
    },
    onError: (err: unknown) => {
      toast.error(
        `Contribution failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    },
  });
}

export function useWithdrawFunds() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaignId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.withdrawFunds(campaignId);
    },
    onSuccess: (_data, campaignId) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({
        queryKey: ["campaign", campaignId.toString()],
      });
      toast.success("Funds withdrawn successfully!");
    },
    onError: (err: unknown) => {
      toast.error(
        `Withdrawal failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    },
  });
}

export function useRefundContribution() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaignId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.refundContribution(campaignId);
    },
    onSuccess: (_data, campaignId) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({
        queryKey: ["campaign", campaignId.toString()],
      });
      toast.success("Refund processed!");
    },
    onError: (err: unknown) => {
      toast.error(
        `Refund failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    },
  });
}
