"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { createProject, updateProject } from "@/services/project.service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { classifyBusiness } from "@/src/lib/workflow/selection";
import { ArrowRight, Layers3, Store, Code2, Lightbulb, Sparkles as SparkleIcon } from "lucide-react";

const workflowSteps = [
  { key: "research", label: "Research" },
  { key: "product", label: "PRD" },
  { key: "validation", label: "Validation" },
  { key: "architecture", label: "Architecture" },
  { key: "code", label: "Code Plan" },
] as const;

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated?: () => void;
}

export function CreateProjectModal({ open, onOpenChange, onProjectCreated }: CreateProjectModalProps) {
  const [projectName, setProjectName] = useState("");
  const [startupIdea, setStartupIdea] = useState("");
  const [industry, setIndustry] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [businessModel, setBusinessModel] = useState("auto_classify");
  const [country, setCountry] = useState("India");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [workflowProgress, setWorkflowProgress] = useState(0);
  const [workflowStage, setWorkflowStage] = useState("Preparing blueprint...");
  const [plannedSteps, setPlannedSteps] = useState<string[]>(["research", "product", "validation"]);
  const classification = classifyBusiness({ idea: startupIdea, industry, businessModel });
  const stepLabels: Record<string, string> = {
    research: "Market & business feasibility",
    product: "Offer & customer experience",
    validation: "Venture reality check",
    architecture: "Technical architecture",
    code: "Engineering plan",
  };
  const { user } = useAuth();
  const router = useRouter();

  const handleCreateProject = async () => {
    if (!user) {
      toast.error("You must be logged in to create a project");
      return;
    }

    if (!projectName.trim()) {
      toast.error("Please enter a project name");
      return;
    }

    if (!startupIdea.trim()) {
      toast.error("Please describe your startup idea");
      return;
    }

    if (!industry) {
      toast.error("Please select an industry");
      return;
    }

    if (!targetAudience.trim()) {
      toast.error("Please specify your target audience");
      return;
    }

    setIsLoading(true);
    let projectId = "";

    try {
      console.log("=== CREATE PROJECT STARTED ===");
      
      // Step 1: Create project
      projectId = await createProject(user.uid, {
        title: projectName,
        idea: startupIdea,
        industry,
        targetAudience,
        businessModel,
        country: country.trim() || "India",
        city: city.trim(),
        budget: budget.trim(),
      });

      console.log(`Project created: ${projectId}`);

      // Step 2: Update status to generating
      await updateProject(projectId, user.uid, { status: "generating" });
      console.log(`Project status updated to: generating`);

      // Step 3: Call workflow generation API
      console.log("Starting workflow generation...");
      const workflowResponse = await fetch("/api/workflow/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await user.getIdToken()}`,
        },
        body: JSON.stringify({
          projectId,
          userId: user.uid,
          idea: startupIdea,
          industry, targetAudience, businessModel, country: country.trim() || "India", city: city.trim(), budget: budget.trim(),
        }),
      });

      if (!workflowResponse.ok) {
        const errorPayload = await workflowResponse.json().catch(() => null);
        console.error("Workflow API error:", errorPayload);
        throw new Error(errorPayload?.error || "Failed to generate blueprint");
      }

      if (!workflowResponse.body) {
        throw new Error("Workflow stream was not available");
      }

      // Step 4: Process stream
      const reader = workflowResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalResult: any = null;
      let activeSteps = plannedSteps;
      const stepIndexMap = new Map(activeSteps.map((step, index) => [step, index]));

      console.log("Processing workflow stream...");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const payload = JSON.parse(line);

            if (payload.type === "progress") {
              const event = payload.event;
              if (event?.type === "started") {
                activeSteps = event.plannedSteps || activeSteps;
                setPlannedSteps(activeSteps);
                setWorkflowProgress(5);
                setWorkflowStage(event.label || "Starting your founder team...");
              } else if (event?.type === "synthesis_started") {
                setWorkflowProgress(94);
                setWorkflowStage("Connecting the dots across agents and quality-checking the report...");
              } else if (event?.type === "synthesis_completed") {
                setWorkflowProgress(98);
                setWorkflowStage("Your founder playbook is ready...");
              } else if (event?.step) {
                const index = activeSteps.indexOf(event.step);
                const progress = index >= 0 ? Math.round(((index + 1) / activeSteps.length) * 92) : 10;
                setWorkflowProgress(progress);
                setWorkflowStage(stepLabels[event.step] || event.label || "Working on your blueprint...");
              } else if (event?.type === "completed") {
                setWorkflowProgress(98);
                setWorkflowStage("Preparing your founder playbook...");
              }
            }

            if (payload.type === "result") {
              finalResult = payload;
              console.log("Received final result:", {
                success: payload.success,
                error: payload.error,
              });
            }
          } catch (parseError) {
            console.error("Failed to parse stream line:", line, parseError);
          }
        }
      }

      // Step 5: Check result
      if (!finalResult) {
        throw new Error("No result received from workflow");
      }

      if (!finalResult.success) {
        throw new Error(finalResult.error || "Workflow generation failed");
      }

      console.log("=== WORKFLOW GENERATION COMPLETED ===");
      setWorkflowProgress(100);
      setWorkflowStage("Complete!");

      toast.success("Project created successfully!");
      
      // Reset form
      setProjectName("");
      setStartupIdea("");
      setIndustry("");
      setTargetAudience("");
      setBusinessModel("auto_classify"); setCountry("India"); setCity(""); setBudget("");
      
      // Close modal
      onOpenChange(false);
      
      // Refresh projects list
      if (onProjectCreated) {
        await onProjectCreated();
      }

      // Navigate to project - the project page will load fresh data from Firestore
      console.log(`Navigating to project: ${projectId}`);
      router.push(`/dashboard/projects/${projectId}`);
    } catch (error) {
      console.error("=== CREATE PROJECT FAILED ===");
      console.error("Error:", error);
      
      // Update project status to failed if we created it
      if (projectId && user) {
        try {
          await updateProject(projectId, user.uid, { status: "failed" });
          console.log("Project status updated to: failed");
        } catch (updateError) {
          console.error("Failed to update project status:", updateError);
        }
      }

      toast.error(error instanceof Error ? error.message : "Failed to create project. Please try again");
    } finally {
      setIsLoading(false);
      setWorkflowProgress(0);
      setWorkflowStage("Preparing blueprint...");
      setPlannedSteps(["research", "product", "validation"]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[760px] max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-tight">Give your idea a launch strategy</DialogTitle>
          <DialogDescription>
            Describe the venture. Your AI founder team will adapt its research, financial and technical work to the business you are actually building.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {isLoading && (
            <div className="space-y-3 rounded-xl border bg-secondary/60 p-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium">{workflowStage}</p>
                <p className="text-xs text-muted-foreground">{workflowProgress}%</p>
              </div>
              <Progress value={workflowProgress} className="h-2" />
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                {plannedSteps.map((step, index) => (
                  <span
                    key={step}
                    className={`rounded-full px-2.5 py-1 ${workflowProgress >= ((index + 1) / plannedSteps.length) * 92 ? "bg-emerald-100 text-primary dark:bg-emerald-950 dark:text-emerald-400" : "bg-slate-100 dark:bg-slate-800"}`}
                  >
                    {stepLabels[step] || step}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="projectName">Project Name</Label>
            <Input
              id="projectName"
              placeholder="e.g., TaskMaster Pro"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="h-11"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startupIdea">Startup Idea</Label>
            <Textarea
              id="startupIdea"
              placeholder="Describe your startup idea in detail..."
              value={startupIdea}
              onChange={(e) => setStartupIdea(e.target.value)}
              className="min-h-[100px] resize-none"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">Describe the customer, the problem, your solution and how the business will operate.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="button" size="sm" variant="outline" disabled={isLoading} onClick={() => { setProjectName("Mishti Kolkata"); setStartupIdea("A premium Bengali sweets retail store with fresh mithai, gift boxes, takeaway and local delivery."); setIndustry("food_beverage"); setBusinessModel("physical_retail"); setTargetAudience("Families, Bengali communities, professionals and celebration buyers"); setCity("Pune"); setBudget("₹25 lakh"); }}> <Store className="mr-1.5 h-3.5 w-3.5"/> Physical store</Button>
              <Button type="button" size="sm" variant="outline" disabled={isLoading} onClick={() => { setProjectName("RetailMind"); setStartupIdea("An AI SaaS platform that forecasts inventory, recommends purchase quantities and analyses sales for independent retailers."); setIndustry("it_software"); setBusinessModel("saas_digital"); setTargetAudience("Independent retailers and small supermarket chains"); setCity("Pune"); setBudget("₹30 lakh"); }}> <Code2 className="mr-1.5 h-3.5 w-3.5"/> IT / SaaS</Button>
              <Button type="button" size="sm" variant="outline" disabled={isLoading} onClick={() => { setProjectName("UrbanX One"); setStartupIdea("An integrated lifestyle destination combining retail, a café, coworking, fitness, EV charging and a shared digital membership experience."); setIndustry("multi_industry"); setBusinessModel("hybrid"); setTargetAudience("Urban families, students, professionals and local businesses"); setCity("Pune"); setBudget("₹5 crore"); }}> <Layers3 className="mr-1.5 h-3.5 w-3.5"/> Multi-industry</Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select value={industry} onValueChange={setIndustry} disabled={isLoading}>
                <SelectTrigger id="industry" className="h-11">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="it_software">IT / Software / SaaS</SelectItem>
                  <SelectItem value="ai">AI / Machine Learning</SelectItem>
                  <SelectItem value="fintech">FinTech / Financial Services</SelectItem>
                  <SelectItem value="healthcare">Healthcare / Wellness</SelectItem>
                  <SelectItem value="healthtech">HealthTech</SelectItem>
                  <SelectItem value="edtech">Education / EdTech</SelectItem>
                  <SelectItem value="retail">Retail / Consumer Goods</SelectItem>
                  <SelectItem value="food_beverage">Food & Beverage / Hospitality</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing / Industrial</SelectItem>
                  <SelectItem value="agriculture">Agriculture / AgriTech</SelectItem>
                  <SelectItem value="automotive">Automotive / Mobility</SelectItem>
                  <SelectItem value="energy">Energy / Sustainability</SelectItem>
                  <SelectItem value="real_estate">Real Estate / Construction</SelectItem>
                  <SelectItem value="logistics">Logistics / Supply Chain</SelectItem>
                  <SelectItem value="tourism">Tourism / Travel</SelectItem>
                  <SelectItem value="multi_industry">Multi-industry / Hybrid</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetAudience">Target Audience</Label>
              <Input
                id="targetAudience"
                placeholder="e.g., Small businesses"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="h-11"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessModel">Business Model</Label>
            <Select value={businessModel} onValueChange={setBusinessModel} disabled={isLoading}>
              <SelectTrigger id="businessModel" className="h-11"><SelectValue placeholder="Select business model" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto_classify">Not sure — let AI classify</SelectItem>
                <SelectItem value="physical_retail">Physical retail store</SelectItem>
                <SelectItem value="restaurant_hospitality">Restaurant / Food / Hospitality</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                <SelectItem value="service">Service-based business</SelectItem>
                <SelectItem value="ecommerce">E-commerce</SelectItem>
                <SelectItem value="saas_digital">SaaS / Digital product</SelectItem>
                <SelectItem value="marketplace">Marketplace / Platform</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">This determines which financial, location and operational sections the report generates.</p>
          </div>

          <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 dark:border-emerald-900/70 dark:from-emerald-950/40 dark:via-slate-900 dark:to-teal-950/30">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-emerald-600 p-2 text-white"><SparkleIcon className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">Your AI founder team</p>
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-primary dark:bg-emerald-900 dark:text-emerald-300">Adaptive workflow</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground dark:text-slate-300">{classification.explanation}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {["Market scout", "Offer designer", "Reality checker", "Financial planner"].map((name) => <div key={name} className="rounded-lg border border-white/80 bg-white/80 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">✓ {name}</div>)}
              {classification.requiresTechnicalPlanning ? <><div className="rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">✓ Technical architect</div><div className="rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">✓ Code planner</div></> : <div className="col-span-2 sm:col-span-2 rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-xs text-muted-foreground dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">Code planning stays off for non-IT ventures. Your plan focuses on the real-world launch.</div>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="country">Country / Market</Label><Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="India" disabled={isLoading} /></div>
            <div className="space-y-2"><Label htmlFor="city">Preferred City (optional)</Label><Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g., Pune" disabled={isLoading} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="budget">Available Startup Budget (optional)</Label><Input id="budget" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="e.g., ₹10 lakh or not decided" disabled={isLoading} /></div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleCreateProject}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Blueprint
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
