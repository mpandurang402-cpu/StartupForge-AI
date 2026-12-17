"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getProject, getProjectReport, updateProject } from "@/services/project.service";
import { Project, ProjectReport } from "@/types/project";
import { RefreshCw, Sparkles, TrendingUp, Loader2, AlertCircle, Database, Boxes } from "lucide-react";
import { toast } from "sonner";
import { RegenerateModal } from "@/components/workspace/regenerate-modal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FounderPlaybook } from "@/components/workspace/founder-playbook";
import { scoreOutOfTen, scorePercent, scoreRating } from "@/src/lib/utils/score";
import { getScoreBand } from "@/src/lib/utils/scoring";
import { classifyBusiness } from "@/src/lib/workflow/selection";
import { AgentTeamStrip } from "@/components/workspace/agent-team-strip";
import { AgentScoreGauge } from "@/components/workspace/agent-visualizations";

export default function ProjectOverviewPage({ params }: { params: Promise<{ projectId: string }> }) {
  // Next.js 16: params is a Promise, use React.use() to unwrap
  const { projectId } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [report, setReport] = useState<ProjectReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      loadProjectData();
    }
  }, [user, projectId]);

  const loadProjectData = async () => {
    if (!user) return;

    console.log(`[ProjectPage] Loading project data for: ${projectId}`);
    console.log(`[ProjectPage] Current user:`, {
      email: user.email,
      uid: user.uid,
      displayName: user.displayName
    });
    setIsLoading(true);
    setError(null);
    
    try {
      // Load project - always fetch fresh from Firestore
      console.log(`[ProjectPage] Calling getProject with projectId: ${projectId}, userId: ${user.uid}`);
      const projectData = await getProject(projectId, user.uid);
      console.log(`[ProjectPage] getProject returned:`, projectData);
      
      if (!projectData) {
        console.error(`[ProjectPage] Project not found: ${projectId}`);
        setError("Project not found");
        return;
      }

      console.log(`[ProjectPage] Project loaded:`, {
        status: projectData.status,
        score: projectData.startupScore,
      });

      setProject(projectData);

      // Load project report
      const reportData = await getProjectReport(projectId, user.uid);
      
      if (reportData) {
        console.log(`[ProjectPage] Report loaded with data:`, {
          hasResearch: !!(reportData as any).research,
          hasPrd: !!(reportData as any).prd,
          hasValidation: !!(reportData as any).validation,
          hasArchitecture: !!(reportData as any).architecture,
          hasCodePlan: !!(reportData as any).codePlan,
        });
      } else {
        console.log(`[ProjectPage] No report data found yet`);
      }

      setReport(reportData);
    } catch (err: any) {
      console.error("[ProjectPage] Error loading project:", err);
      
      if (err.message.includes("Unauthorized")) {
        setError("You don't have access to this project");
        toast.error("Unauthorized access");
        setTimeout(() => router.push("/dashboard"), 2000);
      } else {
        setError("Failed to load project");
        toast.error("Failed to load project");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = async (updates: { targetAudience: string; industry: string; businessModel: string }) => {
    if (!user || !project || isRegenerating) return;
    setIsRegenerating(true);
    try {
      await updateProject(projectId, user.uid, { ...updates, status: "generating" });
      setProject({ ...project, ...updates, status: "generating" });

      const token = await user.getIdToken();
      const response = await fetch("/api/workflow/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ projectId, userId: user.uid }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || `Regeneration failed (${response.status}).`);
      }
      if (!response.body) throw new Error("The workflow response stream was unavailable.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalResult: any = null;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const item = JSON.parse(line);
          if (item.type === "result") finalResult = item;
        }
      }
      if (buffer.trim()) {
        const finalLine = JSON.parse(buffer);
        if (finalLine.type === "result") finalResult = finalLine;
      }
      if (!finalResult?.success) throw new Error(finalResult?.error || "The AI workflow did not complete successfully.");

      await loadProjectData();
      toast.success("Founder playbook regenerated successfully.");
    } catch (error) {
      await updateProject(projectId, user.uid, { status: "failed" }).catch(() => undefined);
      throw error;
    } finally {
      setIsRegenerating(false);
    }
  };

  const generated = report as unknown as Record<string, any> | null;

  const formatArray = (value: unknown): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) return value.map((item) => (typeof item === "string" ? item : JSON.stringify(item)));
    return [];
  };

  const formatDatabaseItem = (item: any): string => {
    if (typeof item === 'string') return item;
    if (typeof item === 'object' && item !== null) {
      // Format database schema objects
      if (item.collection || item.table) {
        return `${item.collection || item.table}: ${item.purpose || item.description || ''}`;
      }
      if (item.name) {
        return `${item.name}: ${item.description || item.purpose || ''}`;
      }
    }
    return JSON.stringify(item);
  };

  const formatAPIItem = (item: any): { path: string; description: string } => {
    if (typeof item === 'string') return { path: item, description: '' };
    if (typeof item === 'object' && item !== null) {
      return {
        path: item.path || item.endpoint || item.route || 'API Endpoint',
        description: item.purpose || item.description || ''
      };
    }
    return { path: JSON.stringify(item), description: '' };
  };

  const research = generated?.research;
  const validation = generated?.validation;
  const prd = generated?.prd;
  const architecture = generated?.architecture;
  const roadmap = generated?.roadmap;
  const database = generated?.database;
  const apiDesign = generated?.apiDesign;
  const codePlan = generated?.codePlan;
  const businessPlan = generated?.businessPlan;
  const businessClassification = project ? classifyBusiness({ idea: project.idea, industry: project.industry, businessModel: project.businessModel }) : null;
  const requiresTechnicalPlanning = businessClassification?.requiresTechnicalPlanning ?? false;

  const getScoreLabel = (score: number) => {
    const normalizedScore = scorePercent(score);
    const band = getScoreBand(normalizedScore);
    if (normalizedScore >= 86) return { label: band.label, color: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400" };
    if (normalizedScore >= 71) return { label: band.label, color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400" };
    if (normalizedScore >= 56) return { label: band.label, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400" };
    return { label: band.label, color: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400" };
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardNavbar />
        <div className="flex">
          <WorkspaceSidebar projectId={projectId} />
          <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                  <p className="mt-4 text-muted-foreground">Loading project...</p>
                </div>
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : project ? (
              <>
                {/* Venture command hero */}
                <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-800 bg-[#07131d] px-5 py-6 text-white shadow-[0_24px_70px_-36px_rgba(15,118,110,0.55)] sm:px-8 sm:py-8">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
                  <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
                  <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-4xl">
                      <div className="mb-3 flex flex-wrap items-center gap-2"><Badge className="border border-emerald-300/20 bg-emerald-300/10 text-emerald-100 hover:bg-emerald-300/10"><Sparkles className="mr-1 h-3 w-3" /> Venture command centre</Badge><span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Founder workspace</span></div>
                      <h1 className="font-display text-4xl font-normal tracking-tight sm:text-5xl">{project.title}</h1>
                      <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">{project.idea}</p>
                      <div className="mt-4 flex flex-wrap gap-2">{project.industry && <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-slate-200">{project.industry}</span>}{project.businessModel && <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-slate-200">{project.businessModel}</span>}{project.city && <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-slate-200">{project.city}{project.country ? `, ${project.country}` : ""}</span>}</div>
                    </div>
                    <Button className="relative shrink-0 rounded-xl bg-emerald-400 font-bold text-slate-950 hover:bg-emerald-300" onClick={() => setIsRegenerateModalOpen(true)}><RefreshCw className="mr-2 h-4 w-4" /> Refine venture plan</Button>
                  </div>
                </section>

                <AgentTeamStrip requiresTechnicalPlanning={requiresTechnicalPlanning} />

                {/* Founder readiness score */}
                <SectionCard title="Founder readiness" description="A snapshot of the venture’s current business case—not a prediction or a guarantee." icon={TrendingUp}>
                  <div className="grid gap-5 lg:grid-cols-[minmax(280px,0.8fr)_1.2fr] lg:items-center">
                    <AgentScoreGauge value={scoreRating(project.startupScore)} label="Venture readiness" detail="A ten-point assessment of the opportunity, feasibility and delivery path." />
                    <div className="space-y-3">
                      <Badge className={`${getScoreLabel(project.startupScore).color} px-3 py-1.5 text-xs font-bold`}>{getScoreLabel(project.startupScore).label}</Badge>
                      {project.startupScore === 0 ? (
                        <p className="text-sm leading-7 text-muted-foreground">Your venture score will appear after AI validation completes. The validation report explains the dimensions, evidence and assumptions behind the assessment.</p>
                      ) : (
                        <p className="text-sm leading-7 text-muted-foreground">This is an evidence-led assessment of the opportunity as currently described. Open the validation report to see the rationale, outstanding unknowns and the milestone that could strengthen the business case.</p>
                      )}
                      <Link href={`/dashboard/projects/${projectId}/validation`} className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40">Explore validation report <TrendingUp className="h-3.5 w-3.5" /></Link>
                    </div>
                  </div>
                </SectionCard>

                {businessPlan && <FounderPlaybook
                  businessPlan={businessPlan}
                  founderSynthesis={generated?.founderSynthesis}
                  reportReview={generated?.reportReview}
                  validation={generated?.validation}
                  projectTitle={project.title}
                  projectId={projectId}
                  reportSnapshot={{
                    research: generated?.research ?? null,
                    validation: generated?.validation ?? null,
                    prd: generated?.prd ?? null,
                    architecture: generated?.architecture ?? null,
                    roadmap: generated?.roadmap ?? null,
                    database: generated?.database ?? null,
                    apiDesign: generated?.apiDesign ?? null,
                    codePlan: generated?.codePlan ?? null,
                    businessPlan: generated?.businessPlan ?? null,
                    founderSynthesis: generated?.founderSynthesis ?? null,
                    reportReview: generated?.reportReview ?? null,
                    liveMarketResearch: generated?.liveMarketResearch ?? null,
                  }}
                />}

                {/* Project Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SectionCard title="Project Details" icon={Sparkles}>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Industry</p>
                        <Badge variant="secondary" className="text-sm capitalize">{project.industry}</Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Target Audience</p>
                        <p className="text-sm">{project.targetAudience}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Status</p>
                        <Badge 
                          variant="secondary" 
                          className={`text-sm capitalize ${
                            project.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' :
                            project.status === 'generating' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400' :
                            project.status === 'failed' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400' :
                            ''
                          }`}
                        >
                          {project.status}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Created</p>
                        <p className="text-sm">{new Date(project.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard title="Quick Actions">
                    <div className="space-y-3">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start h-12"
                        onClick={() => router.push(`/dashboard/projects/${projectId}/research`)}
                      >
                        View Research Report
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start h-12"
                        onClick={() => router.push(`/dashboard/projects/${projectId}/prd`)}
                      >
                        View PRD Document
                      </Button>
                      {requiresTechnicalPlanning && (
                        <Button
                          variant="outline"
                          className="w-full justify-start h-12"
                          onClick={() => router.push(`/dashboard/projects/${projectId}/architecture`)}
                        >
                          View Technical Architecture
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        className="w-full justify-start h-12"
                        onClick={() => router.push(`/dashboard/projects/${projectId}/chat`)}
                      >
                        Chat with AI
                      </Button>
                    </div>
                  </SectionCard>
                </div>

                {!report ? (
                  <SectionCard title="AI Blueprint Status">
                    <div className="rounded-xl border border-dashed border-border p-6">
                      <p className="text-sm text-muted-foreground">
                        Your project blueprint is still generating. The workspace will populate automatically once the AI agents complete.
                      </p>
                    </div>
                  </SectionCard>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <SectionCard title="Research" icon={Sparkles}>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Industry Summary</p>
                          <p className="text-sm text-muted-foreground">{research?.industrySummary ?? "Generated research summary will appear here."}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-2">Opportunities</p>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            {formatArray(research?.opportunities).slice(0, 3).map((item, index) => (
                              <li key={index} className="flex gap-2">
                                <span className="text-primary">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard title="Validation" icon={TrendingUp}>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Overall Score</span>
                          <span className="text-3xl font-bold text-primary">{scoreOutOfTen(validation?.overallStartupScore ?? project.startupScore)}<span className="ml-1 text-sm font-medium text-muted-foreground">/10</span></span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="p-3 rounded-lg bg-secondary/60">Market Need: {scoreOutOfTen(validation?.marketNeedScore ?? 0)}/10</div>
                          <div className="p-3 rounded-lg bg-secondary/60">Feasibility: {scoreOutOfTen(validation?.feasibility ?? 0)}/10</div>
                          <div className="p-3 rounded-lg bg-secondary/60">Competitive edge: {scoreOutOfTen(validation?.competitionScore ?? 0)}/10</div>
                          <div className="p-3 rounded-lg bg-secondary/60">Execution ease: {scoreOutOfTen(100 - scorePercent(validation?.technicalComplexity ?? 0))}/10</div>
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard title="PRD" icon={Sparkles}>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <p>{prd?.problemStatement ?? "Product requirements will appear here."}</p>
                        <p className="font-medium text-foreground">MVP Features</p>
                        <ul className="space-y-2">
                          {formatArray(prd?.mvpFeatures).slice(0, 4).map((item, index) => (
                            <li key={index} className="flex gap-2"><span className="text-primary">•</span><span>{item}</span></li>
                          ))}
                        </ul>
                      </div>
                    </SectionCard>

                    {requiresTechnicalPlanning && <SectionCard title="Architecture" icon={Boxes}>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Frontend</p>
                        <ul className="space-y-2">{formatArray(architecture?.frontend).slice(0, 3).map((item, index) => <li key={index} className="flex gap-2"><span className="text-primary">•</span><span>{item}</span></li>)}</ul>
                        <p className="font-medium text-foreground">Backend</p>
                        <ul className="space-y-2">{formatArray(architecture?.backend).slice(0, 3).map((item, index) => <li key={index} className="flex gap-2"><span className="text-primary">•</span><span>{item}</span></li>)}</ul>
                      </div>
                    </SectionCard>}

                    {requiresTechnicalPlanning && <SectionCard title="Database" icon={Database}>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        {(Array.isArray(database) ? database : []).slice(0, 4).map((item, index) => {
                          const formatted = formatDatabaseItem(item);
                          return (
                            <div key={index} className="p-3 rounded-lg bg-secondary/60">
                              {formatted}
                            </div>
                          );
                        })}
                      </div>
                    </SectionCard>}

                    <SectionCard title="Roadmap" icon={TrendingUp}>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        {formatArray(roadmap?.developmentRoadmap ?? roadmap).slice(0, 4).map((item, index) => (
                          <div key={index} className="p-3 rounded-lg bg-secondary/60">{item}</div>
                        ))}
                      </div>
                    </SectionCard>

                    {requiresTechnicalPlanning && <SectionCard title="Code Plan" icon={Sparkles}>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Components</p>
                        {formatArray(codePlan?.components).slice(0, 4).map((item, index) => (
                          <div key={index} className="p-3 rounded-lg bg-secondary/60">{item}</div>
                        ))}
                        <p className="font-medium text-foreground">API Endpoints</p>
                        {(Array.isArray(apiDesign) ? apiDesign : []).slice(0, 3).map((item, index) => {
                          const formatted = formatAPIItem(item);
                          return (
                            <div key={index} className="p-3 rounded-lg bg-secondary/60">
                              <div className="font-medium text-foreground mb-1">
                                <code className="text-xs">{formatted.path}</code>
                              </div>
                              {formatted.description && (
                                <div className="text-xs">{formatted.description}</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </SectionCard>}
                  </div>
                )}
              </>
            ) : null}
          </main>
        </div>

        {project && (
          <RegenerateModal
            open={isRegenerateModalOpen}
            onOpenChange={setIsRegenerateModalOpen}
            currentProject={{
              projectName: project.title,
              description: project.idea,
              industry: project.industry,
              targetAudience: project.targetAudience,
              startupScore: project.startupScore,
              businessModel: project.businessModel || "other",
            }}
            onRegenerate={handleRegenerate}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
