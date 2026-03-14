import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Target,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useContributeToCampaign,
  useGetCampaign,
  useRefundContribution,
  useWithdrawFunds,
} from "../hooks/useQueries";
import {
  formatTokens,
  getCampaignStatus,
  getDeadlineInfo,
  getProgressPercent,
  shortenPrincipal,
} from "../lib/campaign";

const DETAIL_SKELETON_IDS = ["dsk-a", "dsk-b", "dsk-c"];

interface CampaignDetailPageProps {
  campaignId: bigint;
  onBack: () => void;
}

export function CampaignDetailPage({
  campaignId,
  onBack,
}: CampaignDetailPageProps) {
  const { data: campaign, isLoading, isError } = useGetCampaign(campaignId);
  const { identity, loginStatus } = useInternetIdentity();
  const [contributionAmount, setContributionAmount] = useState("");

  const contribute = useContributeToCampaign();
  const withdraw = useWithdrawFunds();
  const refund = useRefundContribution();

  const isLoggedIn = loginStatus === "success" && !!identity;
  const myPrincipal = identity?.getPrincipal().toString();

  const status = campaign ? getCampaignStatus(campaign) : null;
  const progress = campaign ? getProgressPercent(campaign) : 0;
  const deadline = campaign ? getDeadlineInfo(campaign.deadline) : null;

  const isCreator = campaign && myPrincipal === campaign.creator.toString();
  const isContributor = campaign?.contributions.some(
    (c) => c.principal.toString() === myPrincipal,
  );

  const canContribute = status === "active" && isLoggedIn && !isCreator;
  const canWithdraw = status === "funded" && isCreator && !campaign?.withdrawn;
  const canRefund = status === "failed" && isContributor && isLoggedIn;

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault();
    if (!contributionAmount || !campaign) return;
    await contribute.mutateAsync({
      campaignId: campaign.id,
      amount: BigInt(Math.round(Number.parseFloat(contributionAmount))),
    });
    setContributionAmount("");
  }

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-10 max-w-4xl">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6 -ml-2"
          data-ocid="campaign.link"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <div className="space-y-6" data-ocid="campaign.loading_state">
          <Skeleton className="h-10 w-3/4 bg-muted" />
          <Skeleton className="h-4 w-full bg-muted" />
          <Skeleton className="h-4 w-2/3 bg-muted" />
          <Skeleton className="h-2 w-full bg-muted" />
          <div className="grid grid-cols-3 gap-4">
            {DETAIL_SKELETON_IDS.map((skId) => (
              <Skeleton key={skId} className="h-20 bg-muted rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (isError || !campaign) {
    return (
      <main
        className="container mx-auto px-4 py-10 max-w-4xl"
        data-ocid="campaign.error_state"
      >
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6 -ml-2"
          data-ocid="campaign.link"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <div className="text-center py-24">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="font-display text-2xl font-700 mb-2">
            Campaign Not Found
          </h2>
          <p className="text-muted-foreground">
            This campaign doesn&apos;t exist or failed to load.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-10 max-w-4xl">
      <Button
        variant="ghost"
        onClick={onBack}
        className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
        data-ocid="campaign.link"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> All Campaigns
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-start gap-3">
            <h1 className="font-display text-4xl font-800 leading-tight text-foreground flex-1">
              {campaign.title}
            </h1>
            <StatusBadge status={status!} />
          </div>
          <p className="text-muted-foreground text-base leading-relaxed max-w-2xl">
            {campaign.description}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>by</span>
            <Badge
              variant="outline"
              className="border-border font-mono text-xs"
            >
              {shortenPrincipal(campaign.creator)}
            </Badge>
            {isCreator && (
              <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">
                You
              </Badge>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Target className="h-4 w-4" />
              <span>Raised</span>
            </div>
            <div className="font-display text-2xl font-700 text-primary">
              {formatTokens(campaign.totalRaised)}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              of {formatTokens(campaign.goalAmount)} ICP goal
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Users className="h-4 w-4" />
              <span>Backers</span>
            </div>
            <div className="font-display text-2xl font-700 text-foreground">
              {campaign.contributions.length}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              contributors
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Clock className="h-4 w-4" />
              <span>Deadline</span>
            </div>
            <div
              className={`font-display text-2xl font-700 ${
                deadline?.isExpired ? "text-destructive" : "text-accent"
              }`}
            >
              {deadline?.label}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {new Date(
                Number(campaign.deadline / 1_000_000n),
              ).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-foreground">
              Funding Progress
            </span>
            <span className="font-display text-xl font-700 text-primary">
              {progress}%
            </span>
          </div>
          <div className="relative h-3 overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              className="h-full rounded-full bg-primary progress-glow"
            />
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{formatTokens(campaign.totalRaised)} ICP raised</span>
            <span>{formatTokens(campaign.goalAmount)} ICP goal</span>
          </div>
        </div>

        {/* Action Panel */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-5">
          <h2 className="font-display text-xl font-700">Actions</h2>
          <Separator className="bg-border" />

          {/* Not logged in */}
          {!isLoggedIn && (
            <div className="text-center py-4" data-ocid="campaign.panel">
              <p className="text-muted-foreground mb-4">
                Connect your wallet to back this campaign or manage your
                contributions.
              </p>
            </div>
          )}

          {/* Contribute */}
          {canContribute && (
            <form onSubmit={handleContribute} className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Back this campaign
              </h3>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Label htmlFor="amount" className="sr-only">
                    Amount in ICP
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Amount in ICP"
                    value={contributionAmount}
                    onChange={(e) => setContributionAmount(e.target.value)}
                    className="bg-secondary border-border"
                    data-ocid="campaign.input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={contribute.isPending || !contributionAmount}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6"
                  data-ocid="campaign.primary_button"
                >
                  {contribute.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Back It"
                  )}
                </Button>
              </div>
              {contribute.isPending && (
                <p
                  className="text-sm text-muted-foreground"
                  data-ocid="campaign.loading_state"
                >
                  Processing your contribution...
                </p>
              )}
            </form>
          )}

          {/* Withdraw */}
          {canWithdraw && (
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Goal reached! Withdraw your funds
              </h3>
              <p className="text-sm text-muted-foreground">
                Your campaign met its goal. You can now withdraw{" "}
                {formatTokens(campaign.totalRaised)} ICP.
              </p>
              <Button
                onClick={() => withdraw.mutate(campaign.id)}
                disabled={withdraw.isPending}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
                data-ocid="campaign.primary_button"
              >
                {withdraw.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Withdrawing...
                  </>
                ) : (
                  `Withdraw ${formatTokens(campaign.totalRaised)} ICP`
                )}
              </Button>
            </div>
          )}

          {/* Refund */}
          {canRefund && (
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <XCircle className="h-4 w-4 text-destructive" />
                Campaign failed — claim your refund
              </h3>
              <p className="text-sm text-muted-foreground">
                The campaign did not reach its goal. Reclaim your contributed
                ICP.
              </p>
              <Button
                onClick={() => refund.mutate(campaign.id)}
                disabled={refund.isPending}
                variant="destructive"
                className="font-semibold"
                data-ocid="campaign.delete_button"
              >
                {refund.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing refund...
                  </>
                ) : (
                  "Get Refund"
                )}
              </Button>
            </div>
          )}

          {/* Already withdrawn */}
          {status === "withdrawn" && (
            <div className="flex items-center gap-3 text-muted-foreground py-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>
                Funds have been successfully withdrawn by the campaign creator.
              </span>
            </div>
          )}
        </div>

        {/* Contributors List */}
        {campaign.contributions.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h2 className="font-display text-xl font-700">
              Backers
              <span className="ml-2 font-body text-base font-normal text-muted-foreground">
                ({campaign.contributions.length})
              </span>
            </h2>
            <Separator className="bg-border" />
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {campaign.contributions.map((contribution, contribIdx) => (
                <div
                  key={contribution.principal.toString()}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/50"
                  data-ocid={`campaign.row.${contribIdx + 1}`}
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {shortenPrincipal(contribution.principal)}
                    {contribution.principal.toString() === myPrincipal && (
                      <Badge className="ml-2 bg-accent/20 text-accent border-accent/30 text-xs">
                        You
                      </Badge>
                    )}
                  </span>
                  <span className="font-semibold text-sm text-primary">
                    {formatTokens(contribution.amount)} ICP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </main>
  );
}
