import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, Target, Users } from "lucide-react";
import { motion } from "motion/react";
import type { CampaignView } from "../backend.d";
import {
  formatTokens,
  getCampaignStatus,
  getDeadlineInfo,
  getProgressPercent,
} from "../lib/campaign";
import { StatusBadge } from "./StatusBadge";

interface CampaignCardProps {
  campaign: CampaignView;
  index: number;
  onClick: () => void;
}

export function CampaignCard({ campaign, index, onClick }: CampaignCardProps) {
  const status = getCampaignStatus(campaign);
  const progress = getProgressPercent(campaign);
  const deadline = getDeadlineInfo(campaign.deadline);
  const contributorCount = campaign.contributions.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      data-ocid={`campaign.item.${index + 1}`}
    >
      <Card className="card-glass shadow-card group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-700 leading-snug text-card-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {campaign.title}
            </h3>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {campaign.description}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-primary">
                {formatTokens(campaign.totalRaised)} ICP
              </span>
              <span className="text-muted-foreground">
                of {formatTokens(campaign.goalAmount)} ICP
              </span>
            </div>
            <div className="relative h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                style={{
                  width: `${progress}%`,
                  boxShadow:
                    progress > 0
                      ? "0 0 8px oklch(0.64 0.16 160 / 0.7), 0 0 16px oklch(0.64 0.16 160 / 0.3)"
                      : "none",
                }}
              />
            </div>
            <div className="text-xs text-muted-foreground text-right">
              {progress}% funded
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>
                {contributorCount} backer{contributorCount !== 1 ? "s" : ""}
              </span>
            </div>
            <div
              className={`flex items-center gap-1 ${deadline.isExpired ? "text-destructive" : "text-accent"}`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{deadline.label}</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-0">
          <Button
            onClick={onClick}
            className="w-full bg-secondary hover:bg-primary hover:text-primary-foreground text-secondary-foreground transition-all duration-200"
            variant="secondary"
            data-ocid={`campaign.secondary_button.${index + 1}`}
          >
            View Campaign
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
