import type { CampaignView } from "../backend.d";

export type CampaignStatus = "active" | "funded" | "failed" | "withdrawn";

export function getCampaignStatus(campaign: CampaignView): CampaignStatus {
  if (campaign.withdrawn) return "withdrawn";
  const deadlineMs = Number(campaign.deadline / 1_000_000n);
  const now = Date.now();
  const goalMet = campaign.totalRaised >= campaign.goalAmount;
  if (deadlineMs < now) {
    return goalMet ? "funded" : "failed";
  }
  return goalMet ? "funded" : "active";
}

export function getProgressPercent(campaign: CampaignView): number {
  if (campaign.goalAmount === 0n) return 0;
  const pct = Number((campaign.totalRaised * 100n) / campaign.goalAmount);
  return Math.min(pct, 100);
}

export function formatTokens(amount: bigint): string {
  return Number(amount).toLocaleString();
}

export function getDeadlineInfo(deadline: bigint): {
  label: string;
  isExpired: boolean;
} {
  const deadlineMs = Number(deadline / 1_000_000n);
  const now = Date.now();
  const diff = deadlineMs - now;

  if (diff <= 0) {
    return { label: "Ended", isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) {
    return { label: `${days}d ${hours}h left`, isExpired: false };
  }
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) {
    return { label: `${hours}h ${minutes}m left`, isExpired: false };
  }
  return { label: `${minutes}m left`, isExpired: false };
}

export function shortenPrincipal(principal: { toString(): string }): string {
  const str = principal.toString();
  if (str.length <= 12) return str;
  return `${str.slice(0, 6)}...${str.slice(-4)}`;
}
