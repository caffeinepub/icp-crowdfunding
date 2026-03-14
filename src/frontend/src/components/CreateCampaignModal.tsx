import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useCreateCampaign } from "../hooks/useQueries";

interface CreateCampaignModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateCampaignModal({
  open,
  onClose,
}: CreateCampaignModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");

  const createCampaign = useCreateCampaign();

  function reset() {
    setTitle("");
    setDescription("");
    setGoalAmount("");
    setDeadlineDate("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !description || !goalAmount || !deadlineDate) return;

    const goalBigint = BigInt(Math.round(Number.parseFloat(goalAmount)));
    const deadlineNs = BigInt(new Date(deadlineDate).getTime()) * 1_000_000n;

    await createCampaign.mutateAsync({
      title,
      description,
      goalAmount: goalBigint,
      deadline: deadlineNs,
    });

    reset();
    onClose();
  }

  function handleClose() {
    if (!createCampaign.isPending) {
      reset();
      onClose();
    }
  }

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split("T")[0];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        className="card-glass border-border sm:max-w-lg"
        data-ocid="campaign.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-700">
            Launch a Campaign
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Set your funding goal and inspire backers to support your vision.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-semibold">
              Campaign Title
            </Label>
            <Input
              id="title"
              placeholder="e.g. Community Solar Garden Initiative"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="bg-secondary border-border focus:border-primary"
              data-ocid="campaign.input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe your campaign, what you're building, and how funds will be used..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="bg-secondary border-border focus:border-primary resize-none"
              data-ocid="campaign.textarea"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="goal" className="text-sm font-semibold">
                Goal Amount (ICP)
              </Label>
              <Input
                id="goal"
                type="number"
                min="1"
                step="1"
                placeholder="1000"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                required
                className="bg-secondary border-border focus:border-primary"
                data-ocid="campaign.secondary_button"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deadline" className="text-sm font-semibold">
                Deadline
              </Label>
              <Input
                id="deadline"
                type="date"
                min={minDateStr}
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                required
                className="bg-secondary border-border focus:border-primary"
                data-ocid="campaign.select"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createCampaign.isPending}
              className="flex-1 border-border"
              data-ocid="campaign.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createCampaign.isPending ||
                !title ||
                !description ||
                !goalAmount ||
                !deadlineDate
              }
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              data-ocid="campaign.submit_button"
            >
              {createCampaign.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Launching...
                </>
              ) : (
                "Launch Campaign"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
