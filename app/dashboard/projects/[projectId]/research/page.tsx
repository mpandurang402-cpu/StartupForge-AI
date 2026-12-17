"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Search, TrendingUp, Target, Sparkles, Lightbulb, Compass, FlaskConical, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProject, getProjectReport } from "@/services/project.service";
import { LiveResearchPanel } from "@/components/workspace/live-research-panel";
import { AgentBarChart, AgentMetricGrid } from "@/components/workspace/agent-visualizations";
import type { Project } from "@/types/project";

export default function ResearchPage({ params }: { params: Promise<{ projectId: string }> }) {
  // In Next.js 16, params is a Promise and must be unwrapped
  const { projectId } = use(params);
  const [research, setResearch] = useState<any>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [liveMarketResearch, setLiveMarketResearch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  console.log(`[ResearchPage] Rendering with projectId: ${projectId}`);

  useEffect(() => {
    const load = async () => {
      if (!user) {
        console.log("[ResearchPage] No user, skipping load");
        return;
      }
      
      if (!projectId || projectId === "undefined") {
        console.error("[ResearchPage] Invalid projectId:", projectId);
        setError("Invalid project ID");
        setLoading(false);
        return;
      }

      console.log(`[ResearchPage] Loading research for project: ${projectId}, user: ${user.uid}`);
      
      try {
        const [report, projectData] = await Promise.all([getProjectReport(projectId, user.uid), getProject(projectId, user.uid)]);
        console.log(`[ResearchPage] Report loaded:`, { hasReport: !!report, hasResearch: !!(report as any)?.research });
        setResearch((report as any)?.research ?? null);
        setLiveMarketResearch((report as any)?.liveMarketResearch ?? null);
        setProject(projectData);
      } catch (err: any) {
        console.error("[ResearchPage] Error loading research:", err);
        setError(err.message || "Failed to load research");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId, user]);

  const competitorPositionData = Object.entries(
    (research?.competitors ?? []).reduce((counts: Record<string, number>, competitor: any) => {
      const label = String(competitor.positioning || "Unspecified").trim() || "Unspecified";
      counts[label] = (counts[label] ?? 0) + 1;
      return counts;
    }, {})
  ).map(([label, value]) => ({ label, value }));
  const marketCoverageData = [
    { label: "Competitors", value: Array.isArray(research?.competitors) ? research.competitors.length : 0 },
    { label: "Trends", value: Array.isArray(research?.marketTrends) ? research.marketTrends.length : 0 },
    { label: "Opportunities", value: Array.isArray(research?.opportunities) ? research.opportunities.length : 0 },
    { label: "Pain points", value: Array.isArray(research?.painPoints) ? research.painPoints.length : 0 },
    { label: "Risks", value: Array.isArray(research?.risks) ? research.risks.length : 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
          <AgentReportHeader projectId={projectId} eyebrow="Agent 01 · Market intelligence" title="Find the market signal." description="Map the customers, competitors and unmet needs that could make this venture matter. Read the signals as hypotheses to test—not proof of demand." icon={Search} step={1} accent="emerald" insight="Start with the strongest customer pain, then test whether buyers will change behaviour or pay for a better answer." />
          {research && <AgentMetricGrid items={[
            { label: "Competitors mapped", value: research.competitors?.length ?? 0, detail: "Named alternatives in the current scan" },
            { label: "Market shifts", value: research.marketTrends?.length ?? 0, detail: "Trends identified for monitoring" },
            { label: "Opportunity spaces", value: research.opportunities?.length ?? 0, detail: "Potential openings to validate" },
            { label: "Proof experiments", value: research.validationExperiments?.length ?? 0, detail: "Tests proposed before scaling" },
          ]} />}


          <LiveResearchPanel
            projectId={projectId}
            initialQuery={`${project?.title || "business"} ${project?.industry || "market"} ${project?.city || project?.country || "India"} competitors customer demand pricing regulations`}
            existingResearch={liveMarketResearch}
          />

          {research && (
            <section className="overflow-hidden rounded-3xl border border-emerald-900/20 bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 p-6 text-white shadow-sm sm:p-8">
              <div className="mb-3 flex items-center gap-2 text-emerald-200"><Sparkles className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-[0.18em]">The market thesis</span></div>
              <h2 className="max-w-4xl text-2xl font-bold tracking-tight sm:text-3xl">Where the opportunity could be hiding</h2>
              <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">{research.marketThesis || research.industrySummary}</p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-200"><Lightbulb className="h-4 w-4" /> Customer insight</p>
                  <p className="text-sm leading-6 text-white">{research.customerInsight || "Customer buying triggers will be refined through discovery interviews."}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-200"><Compass className="h-4 w-4" /> The whitespace</p>
                  <p className="text-sm leading-6 text-white">{research.categoryWhiteSpace || "The market gap needs further validation."}</p>
                </div>
              </div>
            </section>
          )}

          {research && (
            <div className="grid gap-4 lg:grid-cols-2">
              <AgentBarChart title="Competitive positioning mix" description="Counts the competitors in each positioning category named by the research agent. It is not a market-share estimate." data={competitorPositionData} color="#0d9488" />
              <AgentBarChart title="Research coverage snapshot" description="Shows how many evidence items the report currently contains in each area; higher counts do not imply stronger market demand." data={marketCoverageData} color="#6366f1" />
            </div>
          )}

          {/* Competitors */}
          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading research...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : !research || !research.competitors || research.competitors.length === 0 ? (
            <SectionCard title="Competitor Analysis" icon={Search}>
              <div className="p-6 text-center text-muted-foreground">
                <p>No research data available yet. The workflow may still be generating.</p>
              </div>
            </SectionCard>
          ) : (
          <SectionCard title="Competitor Analysis" icon={Search}>
            <div className="space-y-4">
              {research.competitors.map((competitor: any, index: number) => (
                <div
                  key={index}
                  className="p-5 rounded-xl border bg-secondary/60 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{competitor.name}</h3>
                      <Badge variant="secondary" className="mt-1">
                        Position: {competitor.positioning ?? "Emerging"}
                      </Badge>
                    </div>
                    <Badge className="bg-emerald-100 text-primary dark:bg-emerald-950 dark:text-emerald-400">
                      {competitor.pricing}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Strengths</p>
                      <p className="text-sm text-muted-foreground">{Array.isArray(competitor.strengths) ? competitor.strengths.join(", ") : competitor.strengths}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Weaknesses</p>
                      <p className="text-sm text-muted-foreground">{Array.isArray(competitor.weaknesses) ? competitor.weaknesses.join(", ") : competitor.weaknesses}</p>
                    </div>
                  </div>
                  {(competitor.opportunityToExploit || competitor.responseStrategy) && (
                    <div className="grid gap-3 border-t pt-3 md:grid-cols-2">
                      {competitor.opportunityToExploit && <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Opening to explore</p><p className="text-sm leading-relaxed">{competitor.opportunityToExploit}</p></div>}
                      {competitor.responseStrategy && <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-600">How to respond</p><p className="text-sm leading-relaxed">{competitor.responseStrategy}</p></div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
          )}

          {/* Market Trends */}
          <SectionCard title="Market Trends" icon={TrendingUp}>
            <div className="grid gap-3">
              {(research?.marketTrends ?? []).map((trend: string, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 rounded-lg bg-secondary/60"
                >
                  <div className="h-2 w-2 rounded-full bg-emerald-600 mt-2" />
                  <p className="text-sm flex-1">{trend}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Opportunities */}
          <SectionCard title="Opportunities" icon={Target}>
            <div className="grid gap-3">
              {(research?.opportunities ?? []).map((opportunity: string, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900"
                >
                  <div className="h-2 w-2 rounded-full bg-green-600 mt-2" />
                  <p className="text-sm flex-1">{opportunity}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="First-customer plays" icon={Compass} description="Specific ways to earn attention and start conversations.">
              <div className="space-y-3">
                {(research?.goToMarketHooks ?? []).map((hook: string, index: number) => (
                  <div key={index} className="flex gap-3 rounded-xl border bg-slate-50 p-3 dark:bg-slate-900">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{index + 1}</span>
                    <p className="text-sm leading-relaxed">{hook}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard title="Proof before you scale" icon={FlaskConical} description="Small experiments that test the riskiest assumptions.">
              <div className="space-y-3">
                {(research?.validationExperiments ?? []).map((experiment: string, index: number) => (
                  <div key={index} className="flex gap-3 rounded-xl border p-3">
                    <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                    <p className="text-sm leading-relaxed">{experiment}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <SectionCard title="Customer pain points & watch-outs" icon={AlertTriangle}>
            <div className="grid gap-3 md:grid-cols-2">
              {(research?.painPoints ?? []).map((point: string, index: number) => <div key={index} className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-950 dark:bg-amber-950/25 dark:text-amber-100">{point}</div>)}
              {(research?.risks ?? []).map((risk: string, index: number) => <div key={`risk-${index}`} className="rounded-xl bg-rose-50 p-3 text-sm leading-relaxed text-rose-950 dark:bg-rose-950/25 dark:text-rose-100">{risk}</div>)}
            </div>
          </SectionCard>
        </main>
      </div>
    </div>
  );
}
