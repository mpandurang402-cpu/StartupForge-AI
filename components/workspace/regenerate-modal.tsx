"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface RegenerateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentProject?: {
    projectName: string;
    description: string;
    targetAudience: string;
    industry: string;
    businessModel: string;
    startupScore?: number;
  };
  onRegenerate: (updates: { targetAudience: string; industry: string; businessModel: string }) => Promise<void>;
}

export function RegenerateModal({ open, onOpenChange, currentProject, onRegenerate }: RegenerateModalProps) {
  const [targetAudience, setTargetAudience] = useState(currentProject?.targetAudience || "");
  const [industry, setIndustry] = useState(currentProject?.industry || "");
  const [businessModel, setBusinessModel] = useState(currentProject?.businessModel || "");
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    if (!open || !currentProject) return;
    setTargetAudience(currentProject.targetAudience || "");
    setIndustry(currentProject.industry || "");
    setBusinessModel(currentProject.businessModel || "");
  }, [open, currentProject]);

  const handleSubmit = async () => {
    if (!targetAudience.trim() || !industry.trim() || !businessModel.trim()) {
      toast.error("Complete the audience, industry and business model before regenerating.");
      return;
    }
    setIsRegenerating(true);
    try {
      await onRegenerate({ targetAudience: targetAudience.trim(), industry: industry.trim(), businessModel });
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not regenerate the founder playbook.");
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isRegenerating && onOpenChange(nextOpen)}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Refine and regenerate</DialogTitle>
          <DialogDescription>
            Update the venture context. Startup Forge AI will reclassify the business, run only relevant specialist agents and rebuild the connected founder playbook.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {currentProject && (
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
              <p className="text-xs font-semibold text-muted-foreground">CURRENT VENTURE</p>
              <p className="mt-1 text-sm font-semibold">{currentProject.projectName}</p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">{currentProject.description}</p>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="targetAudience">Target audience</Label>
            <Input id="targetAudience" placeholder="e.g. students, local families, small retailers" value={targetAudience} onChange={(event) => setTargetAudience(event.target.value)} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry</Label>
            <Input id="industry" placeholder="e.g. Food & Beverage, EdTech, EV Services" value={industry} onChange={(event) => setIndustry(event.target.value)} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessModel">Core business model</Label>
            <Select value={businessModel} onValueChange={setBusinessModel}>
              <SelectTrigger id="businessModel" className="h-11"><SelectValue placeholder="Select the core business model" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto_classify">Auto-classify from the business idea</SelectItem>
                <SelectItem value="physical_retail">Physical retail store</SelectItem>
                <SelectItem value="franchise">Franchise</SelectItem>
                <SelectItem value="restaurant_food_service">Restaurant / food service</SelectItem>
                <SelectItem value="service_business">Service business</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                <SelectItem value="ecommerce">E-commerce</SelectItem>
                <SelectItem value="subscription">Subscription / SaaS</SelectItem>
                <SelectItem value="digital_product">Digital product / application</SelectItem>
                <SelectItem value="marketplace">Marketplace / platform</SelectItem>
                <SelectItem value="hybrid">Hybrid physical + digital</SelectItem>
                <SelectItem value="other">Other / let AI classify</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-900 dark:border-blue-900 dark:bg-blue-950/20 dark:text-blue-100">Regeneration uses credits and saves these updated details to the project. Existing saved reports and plan snapshots remain in Firestore history.</p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isRegenerating}>Cancel</Button>
          <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700" onClick={() => void handleSubmit()} disabled={isRegenerating}>
            {isRegenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            {isRegenerating ? "Rebuilding playbook..." : "Regenerate playbook"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
