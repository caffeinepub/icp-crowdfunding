import { Badge } from "@/components/ui/badge";
import type { CampaignStatus } from "../lib/campaign";

const statusConfig: Record<
  CampaignStatus,
  { label: string; className: string }
> = {
  active: {
    label: "Active",
    className: "bg-primary/20 text-primary border-primary/30",
  },
  funded: {
    label: "Funded",
    className: "bg-accent/20 text-accent border-accent/30",
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/20 text-destructive border-destructive/30",
  },
  withdrawn: {
    label: "Withdrawn",
    className: "bg-muted text-muted-foreground border-border",
  },
};

export function StatusBadge({ status }: { status: CampaignStatus }) {
  const config = statusConfig[status];
  return (
    <Badge
      variant="outline"
      className={`text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}
