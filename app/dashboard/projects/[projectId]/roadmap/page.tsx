"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Map, CheckCircle2, Clock, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { AgentBarChart, AgentMetricGrid, AgentMilestoneTimeline } from "@/components/workspace/agent-visualizations";

export default function RoadmapPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        const codePlan = (report as any)?.codePlan;
        const roadmapItems = codePlan?.sprintPlan ?? codePlan?.developmentRoadmap ?? [];
        setRoadmap(Array.isArray(roadmapItems) ? roadmapItems : []);
      } catch (err: any) {
        setError(err.message || "Failed to load roadmap");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId, user]);

  const statusConfig = {
    "in-progress": {
      icon: Clock,
      badge: "In Progress",
      badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
      iconClass: "text-blue-600 dark:text-blue-400",
    },
    planned: {
      icon: Circle,
      badge: "Planned",
      badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-muted-foreground",
      iconClass: "text-muted-foreground",
    },
    completed: {
      icon: CheckCircle2,
      badge: "Completed",
      badgeClass: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
      iconClass: "text-green-600 dark:text-green-400",
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
          <AgentReportHeader projectId={projectId} eyebrow="Execution · Milestones" title="Move from plan to proof." description="A staged delivery view that makes dependencies, outcomes and the next milestone easier to understand." icon={Map} step={5} accent="indigo" insight="Treat each phase as a proof point: move forward when the outcome is demonstrated, not simply when tasks are marked complete." />
          {roadmap.length > 0 && <AgentMetricGrid items={[
            { label: "Roadmap stages", value: roadmap.length, detail: "Sequenced phases in this plan" },
            { label: "Total deliverables", value: roadmap.reduce((sum: number, phase: any) => sum + (Array.isArray(phase.deliverables) ? phase.deliverables.length : Array.isArray(phase.features) ? phase.features.length : 0), 0), detail: "Outputs described across phases" },
            { label: "First milestone", value: String(roadmap[0]?.sprint || roadmap[0]?.phase || "Defined in plan"), detail: "The first checkpoint to organise" },
          ]} columns={3} />}


          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading roadmap...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : roadmap.length === 0 ? (
            <SectionCard title="Roadmap is not available yet" icon={Map}>
              <p className="text-sm leading-relaxed text-muted-foreground">The plan does not contain a structured delivery timeline yet. Regenerate the business plan or add milestones in the Founder Command Centre.</p>
            </SectionCard>
          ) : (
          <>
          <AgentBarChart
            title="Roadmap workload by phase"
            description="Counts the deliverables or features listed in each phase. Use the timeline below for sequencing and the chart for scope balance."
            color="#0d9488"
            data={roadmap.map((phase: any, index: number) => ({ label: String(phase.phase ?? phase.sprint ?? `Phase ${index + 1}`), value: Array.isArray(phase.features) ? phase.features.length : Array.isArray(phase.deliverables) ? phase.deliverables.length : phase.focus ? 1 : 0 }))}
          />
          <AgentMilestoneTimeline
            title="Milestone journey"
            description="A visual sequence of the outcomes each phase is expected to produce."
            items={roadmap.map((phase: any, index: number) => ({
              label: String(phase.timeline ?? phase.duration ?? `Stage ${index + 1}`),
              title: String(phase.phase ?? phase.sprint ?? phase.focus ?? `Phase ${index + 1}`),
              detail: String(phase.objective ?? phase.focus ?? (phase.deliverables ?? phase.features ?? []).slice(0, 2).join(" · ") ?? ""),
              signal: String(phase.successSignal ?? phase.successMetric ?? "Review the phase deliverables with the founder team."),
            }))}
          />
          <SectionCard title="Development Timeline" icon={Map}>
            <div className="space-y-6">
              {roadmap.map((phase, index) => {
                const candidateStatus = phase.status ?? (index === 0 ? "completed" : index === 1 ? "in-progress" : "planned");
                const status: keyof typeof statusConfig = candidateStatus === "completed" || candidateStatus === "in-progress" || candidateStatus === "planned" ? candidateStatus : "planned";
                const config = statusConfig[status];
                const Icon = config.icon;

                return (
                  <div key={index} className="relative">
                    {/* Timeline connector */}
                    {index !== roadmap.length - 1 && (
                      <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
                    )}

                    <div className="flex gap-4">
                      {/* Icon */}
                      <div className={`shrink-0 h-12 w-12 rounded-full bg-card border-2 flex items-center justify-center z-10 ${config.iconClass}`}>
                        <Icon className="h-6 w-6" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-8">
                        <div className="p-5 rounded-xl border bg-card dark:border-slate-800 space-y-4">
                          <div className="flex items-start justify-between">
                            <h3 className="font-semibold text-lg">{phase.phase ?? phase.sprint ?? phase}</h3>
                            <Badge className={config.badgeClass}>{config.badge}</Badge>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-3">
                              Features
                            </p>
                            <div className="grid gap-2">
                              {(phase.features ?? phase.deliverables ?? phase.focus ? (phase.features ?? phase.deliverables ?? [phase.focus]) : []).map((feature: string, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                                >
                                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                  <p className="text-sm">{feature}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
