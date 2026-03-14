import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rocket, Search, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CampaignCard } from "../components/CampaignCard";
import { useGetCampaigns } from "../hooks/useQueries";
import { getCampaignStatus } from "../lib/campaign";
import type { CampaignStatus } from "../lib/campaign";

const SKELETON_IDS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];

// Sample seed campaigns shown before real data loads
const SEED_CAMPAIGNS = [
  {
    id: 1n,
    title: "Ocean Cleanup Drone Fleet",
    description:
      "Deploying autonomous solar-powered drones to collect plastic waste from coastal waters across Southeast Asia.",
    goalAmount: 50000n,
    totalRaised: 32500n,
    deadline: BigInt(Date.now() + 12 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: false,
    creator: { toString: () => "fbc28-acdef-12345" } as { toString(): string },
    contributions: Array(47).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
  {
    id: 2n,
    title: "Open Source AI Writing Tools",
    description:
      "Building a suite of privacy-first AI writing assistants that run entirely on-device without sending your data to the cloud.",
    goalAmount: 25000n,
    totalRaised: 25000n,
    deadline: BigInt(Date.now() - 2 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: false,
    creator: { toString: () => "abc12-fghij-67890" } as { toString(): string },
    contributions: Array(124).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
  {
    id: 3n,
    title: "Decentralized Medical Records",
    description:
      "Secure, patient-owned health records on ICP blockchain — giving patients full control of their medical history globally.",
    goalAmount: 100000n,
    totalRaised: 18750n,
    deadline: BigInt(Date.now() + 45 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: false,
    creator: { toString: () => "xyz99-uvwxy-11111" } as { toString(): string },
    contributions: Array(31).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
  {
    id: 4n,
    title: "Urban Vertical Farm Network",
    description:
      "Converting unused urban buildings into productive vertical farms supplying fresh produce to food deserts in major cities.",
    goalAmount: 75000n,
    totalRaised: 8200n,
    deadline: BigInt(Date.now() + 30 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: false,
    creator: { toString: () => "lmn45-opqrs-22222" } as { toString(): string },
    contributions: Array(19).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
  {
    id: 5n,
    title: "Peer-to-Peer Solar Grid",
    description:
      "Enabling homeowners to trade excess solar energy directly with neighbors using smart contracts, bypassing utility companies.",
    goalAmount: 60000n,
    totalRaised: 3000n,
    deadline: BigInt(Date.now() - 5 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: false,
    creator: { toString: () => "pqr33-stuvw-33333" } as { toString(): string },
    contributions: Array(8).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
  {
    id: 6n,
    title: "DAO Governance Toolkit",
    description:
      "A no-code toolkit for community organizations to launch DAOs with voting, treasury management, and proposal systems.",
    goalAmount: 30000n,
    totalRaised: 30000n,
    deadline: BigInt(Date.now() - 10 * 24 * 60 * 60 * 1000) * 1_000_000n,
    withdrawn: true,
    creator: { toString: () => "stu77-vwxyz-44444" } as { toString(): string },
    contributions: Array(89).fill({
      principal: { toString: () => "" } as { toString(): string },
      amount: 0n,
    }),
  },
];

interface HomePageProps {
  onSelectCampaign: (id: bigint) => void;
  onCreateCampaign: () => void;
}

type FilterTab = "all" | CampaignStatus;

export function HomePage({
  onSelectCampaign,
  onCreateCampaign,
}: HomePageProps) {
  const { data: campaigns, isLoading } = useGetCampaigns();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const displayCampaigns = (
    campaigns && campaigns.length > 0 ? campaigns : SEED_CAMPAIGNS
  ) as typeof SEED_CAMPAIGNS;

  const filtered = displayCampaigns.filter((c) => {
    const matchesSearch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesTab =
      activeTab === "all" ||
      getCampaignStatus(c as Parameters<typeof getCampaignStatus>[0]) ===
        activeTab;
    return matchesSearch && matchesTab;
  });

  const stats = {
    total: displayCampaigns.length,
    active: displayCampaigns.filter(
      (c) =>
        getCampaignStatus(c as Parameters<typeof getCampaignStatus>[0]) ===
        "active",
    ).length,
    totalRaised: displayCampaigns.reduce(
      (sum, c) => sum + Number(c.totalRaised),
      0,
    ),
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative hero-bg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        <div className="relative container mx-auto px-4 py-20 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-6">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Decentralized Crowdfunding on ICP</span>
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-800 leading-[1.05] text-foreground mb-4">
              Fund Ideas That
              <span className="text-primary"> Change Everything</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl">
              Launch campaigns, back visionaries, and let smart contracts handle
              the rest. Fully transparent. Fully decentralized.
            </p>
            <div className="flex flex-wrap gap-8 text-sm">
              <div>
                <div className="font-display text-3xl font-700 text-primary">
                  {stats.active}
                </div>
                <div className="text-muted-foreground">Active Campaigns</div>
              </div>
              <div>
                <div className="font-display text-3xl font-700 text-accent">
                  {stats.totalRaised.toLocaleString()} ICP
                </div>
                <div className="text-muted-foreground">Total Raised</div>
              </div>
              <div>
                <div className="font-display text-3xl font-700 text-foreground">
                  {stats.total}
                </div>
                <div className="text-muted-foreground">Campaigns Launched</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Campaign Grid */}
      <section className="container mx-auto px-4 py-12">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-secondary border-border"
              data-ocid="campaign.search_input"
            />
          </div>
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as FilterTab)}
          >
            <TabsList className="bg-secondary">
              <TabsTrigger value="all" data-ocid="campaign.tab">
                All
              </TabsTrigger>
              <TabsTrigger value="active" data-ocid="campaign.tab">
                Active
              </TabsTrigger>
              <TabsTrigger value="funded" data-ocid="campaign.tab">
                Funded
              </TabsTrigger>
              <TabsTrigger value="failed" data-ocid="campaign.tab">
                Failed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Loading skeletons */}
        {isLoading && (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            data-ocid="campaign.loading_state"
          >
            {SKELETON_IDS.map((skId) => (
              <div
                key={skId}
                className="rounded-xl border border-border bg-card p-6 space-y-4"
              >
                <Skeleton className="h-6 w-3/4 bg-muted" />
                <Skeleton className="h-4 w-full bg-muted" />
                <Skeleton className="h-4 w-2/3 bg-muted" />
                <Skeleton className="h-2 w-full bg-muted" />
                <Skeleton className="h-9 w-full bg-muted" />
              </div>
            ))}
          </div>
        )}

        {/* Campaign grid */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((campaign, i) => (
              <CampaignCard
                key={campaign.id.toString()}
                campaign={campaign as Parameters<typeof getCampaignStatus>[0]}
                index={i}
                onClick={() => onSelectCampaign(campaign.id)}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
            data-ocid="campaign.empty_state"
          >
            <Rocket className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl font-600 text-foreground mb-2">
              No campaigns found
            </h3>
            <p className="text-muted-foreground mb-6">
              Be the first to launch a campaign and inspire the community.
            </p>
            <Button
              onClick={onCreateCampaign}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="campaign.primary_button"
            >
              + Launch First Campaign
            </Button>
          </motion.div>
        )}
      </section>
    </main>
  );
}
