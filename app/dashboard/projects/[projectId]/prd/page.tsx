"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { FileText, Users, List, MessageSquare, Sparkles, Heart, Megaphone, TrendingUp, Target, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { AgentBarChart, AgentDonutChart, AgentMetricGrid } from "@/components/workspace/agent-visualizations";

export default function PRDPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [prd, setPrd] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        setPrd((report as any)?.prd ?? null);
      } catch (err: any) {
        setError(err.message || "Failed to load PRD");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId, user]);

  const featureRoadmapData = [
    { label: "MVP features", value: Array.isArray(prd?.mvpFeatures) ? prd.mvpFeatures.length : 0 },
    { label: "Future features", value: Array.isArray(prd?.futureFeatures) ? prd.futureFeatures.length : 0 },
  ];
  const storyPriorityData = ["high", "medium", "low"].map((priority) => ({
    label: `${priority[0].toUpperCase()}${priority.slice(1)} priority`,
    value: Array.isArray(prd?.userStories) ? prd.userStories.filter((story: any) => String(story?.priority ?? "").toLowerCase() === priority).length : 0,
  }));

  const priorityColors: Record<string, string> = {
    High: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
    Medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
    Low: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
          <AgentReportHeader projectId={projectId} eyebrow="Agent 02 · Product & experience" title="Shape the offer people remember." description="Translate the customer problem into a valuable experience, a focused first release and clear reasons to return." icon={FileText} step={2} accent="violet" insight="A strong product plan prioritises the smallest set of experiences that proves customers care." />
          {prd && <AgentMetricGrid items={[
            { label: "Customer personas", value: prd.userPersonas?.length ?? 0, detail: "Distinct customer profiles" },
            { label: "User stories", value: prd.userStories?.length ?? 0, detail: "Needs expressed as outcomes" },
            { label: "MVP features", value: prd.mvpFeatures?.length ?? 0, detail: "Scope for the first release" },
            { label: "Retention loops", value: prd.retentionLoops?.length ?? 0, detail: "Reasons customers may return" },
          ]} />}


          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading PRD...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : (
          <>
          {prd && (
            <section className="overflow-hidden rounded-3xl border bg-gradient-to-br from-violet-950 via-slate-950 to-indigo-950 p-6 text-white shadow-sm sm:p-8">
              <div className="mb-3 flex items-center gap-2 text-violet-200"><Sparkles className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-[0.18em]">Product vision</span></div>
              <h2 className="max-w-4xl text-2xl font-bold sm:text-3xl">Design the experience people remember.</h2>
              <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">{prd.productVision || prd.problemStatement}</p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-200">Positioning</p><p className="text-sm leading-6">{prd.positioningStatement || "Positioning will be refined through customer validation."}</p></div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-200">Signature experience</p><p className="text-sm leading-6">{prd.signatureExperience || "The memorable customer moment will be defined in the product plan."}</p></div>
              </div>
            </section>
          )}

          {prd && (
            <div className="grid gap-4 lg:grid-cols-2">
              <AgentDonutChart title="Product roadmap composition" description="The actual number of near-term MVP features compared with the future backlog." data={featureRoadmapData} />
              <AgentBarChart title="User-story priority profile" description="Distribution of user stories by the priority assigned by the product agent." data={storyPriorityData} color="#7c3aed" />
            </div>
          )}

          {/* User Personas */}
          <SectionCard title="User Personas" icon={Users}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(prd?.userPersonas ?? []).map((persona: any, index: number) => (
                <div
                  key={index}
                  className="p-5 rounded-xl border bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 dark:border-slate-800 space-y-4"
                >
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{persona.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {persona.role} • Age {persona.age}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Goals</p>
                    <div className="space-y-1">
                      {(persona.goals ?? []).map((goal: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-green-600 mt-1.5" />
                          <p className="text-sm">{goal}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Pain Points</p>
                    <div className="space-y-1">
                      {(persona.pains ?? persona.painPoints ?? []).map((pain: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-red-600 mt-1.5" />
                          <p className="text-sm">{pain}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Features */}
          <SectionCard title="Core Features" icon={List}>
            <Accordion type="single" collapsible className="w-full">
              {(prd?.mvpFeatures ?? prd?.features ?? []).map((feature: any, index: number) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{feature.name ?? feature}</span>
                      <Badge className={priorityColors[feature.priority ?? "High"]}>{feature.priority ?? "High"}</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm text-muted-foreground leading-relaxed pl-1">
                      {feature.description ?? feature}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </SectionCard>

          {/* User Stories */}
          <SectionCard title="User Stories" icon={MessageSquare}>
            <div className="space-y-3">
              {(prd?.userStories ?? []).map((story: any, index: number) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900"
                >
                  <p className="text-sm italic">{typeof story === "string" ? story : `${story.asA} / ${story.iWant} / ${story.soThat}`}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Launch campaign ideas" icon={Megaphone}>
              <div className="space-y-3">{(prd?.launchCampaignIdeas ?? []).map((idea: string, index: number) => <div key={index} className="rounded-xl border p-3 text-sm leading-relaxed"><span className="mr-2 font-bold text-violet-600">0{index + 1}</span>{idea}</div>)}</div>
            </SectionCard>
            <SectionCard title="Why customers return" icon={Heart}>
              <div className="space-y-3">{(prd?.retentionLoops ?? []).map((loop: string, index: number) => <div key={index} className="flex gap-2 text-sm leading-relaxed"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{loop}</div>)}</div>
            </SectionCard>
            <SectionCard title="Revenue model" icon={TrendingUp}>
              <div className="space-y-2">{(prd?.revenueModel ?? []).map((model: string, index: number) => <div key={index} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900">{model}</div>)}</div>
            </SectionCard>
            <SectionCard title="What to build next" icon={Target}>
              <div className="space-y-2">{(prd?.futureFeatures ?? []).map((feature: string, index: number) => <div key={index} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900">{feature}</div>)}</div>
            </SectionCard>
          </div>

          <SectionCard title="Success signals" icon={TrendingUp}>
            <div className="grid gap-3 md:grid-cols-2">{(prd?.successMetrics ?? []).map((metric: string, index: number) => <div key={index} className="flex gap-3 rounded-xl border p-3 text-sm"><Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{metric}</div>)}</div>
          </SectionCard>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
