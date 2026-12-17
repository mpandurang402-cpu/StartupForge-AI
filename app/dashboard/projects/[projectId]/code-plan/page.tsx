"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Code2, FolderTree, Route, CalendarClock, Database, Rocket, TerminalSquare, CheckCircle2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { AgentBarChart, AgentDonutChart, AgentMetricGrid } from "@/components/workspace/agent-visualizations";

export default function CodePlanPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [codePlan, setCodePlan] = useState<any>(null);
  const [apiDesign, setApiDesign] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        setCodePlan((report as any)?.codePlan ?? null);
        setApiDesign((report as any)?.apiDesign ?? []);
      } catch (err: any) {
        setError(err.message || "Failed to load code plan");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId, user]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
          <AgentReportHeader projectId={projectId} eyebrow="Agent 05 · Engineering delivery" title="Turn the digital plan into buildable work." description="Explore the system components, APIs, data structures and sprints needed to ship the software layer of this venture." icon={Code2} step={4} accent="cyan" insight="Every sprint should end with a testable customer outcome—not just a list of technical tasks." />
          {codePlan && <AgentMetricGrid items={[
            { label: "Build components", value: codePlan.components?.length ?? 0, detail: "Distinct product responsibilities" },
            { label: "Delivery sprints", value: codePlan.sprintPlan?.length ?? 0, detail: "Planned engineering iterations" },
            { label: "API routes", value: codePlan.apiRoutes?.length ?? apiDesign.length, detail: "Interfaces requiring implementation" },
            { label: "Data collections", value: codePlan.firestoreCollections?.length ?? 0, detail: "Persistence structures described" },
          ]} />}


          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading code plan...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : (
          <>
          {!codePlan ? (
            <SectionCard title="No technical build plan" icon={Code2}>
              <p className="text-sm leading-relaxed text-muted-foreground">A code plan is generated only when software or a digital product is central to the business. A physical shop, restaurant, service centre or manufacturing business receives an operations and launch plan instead.</p>
            </SectionCard>
          ) : (
            <>
            <div className="grid gap-4 lg:grid-cols-2">
              <AgentBarChart
                title="Sprint delivery workload"
                description="Number of deliverables listed for each implementation sprint; this is a scope view, not a duration estimate."
                color="#6366f1"
                data={(codePlan.sprintPlan ?? []).map((sprint: any, index: number) => ({ label: sprint.sprint || `Sprint ${index + 1}`, value: Array.isArray(sprint.deliverables) ? sprint.deliverables.length : 0 }))}
              />
              <AgentDonutChart
                title="Build-scope composition"
                description="Counts the main items in each part of the engineering plan."
                data={[
                  { label: "Components", value: codePlan.components?.length ?? 0 },
                  { label: "Project structure", value: codePlan.projectStructure?.length ?? 0 },
                  { label: "API routes", value: codePlan.apiRoutes?.length ?? apiDesign.length },
                  { label: "Data collections", value: codePlan.firestoreCollections?.length ?? 0 },
                ]}
              />
            </div>
            <Tabs defaultValue="build-map" className="w-full">
              <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                <TabsTrigger value="build-map" className="gap-2 py-2.5"><FolderTree className="h-4 w-4" /> Build map</TabsTrigger>
                <TabsTrigger value="delivery" className="gap-2 py-2.5"><Rocket className="h-4 w-4" /> Delivery</TabsTrigger>
                <TabsTrigger value="setup" className="gap-2 py-2.5"><TerminalSquare className="h-4 w-4" /> First setup</TabsTrigger>
              </TabsList>

              <TabsContent value="build-map" className="mt-5 space-y-6">
                <SectionCard title="Project structure" icon={FolderTree} description="Where the main responsibilities should live in the repository.">
                  <div className="grid gap-2 md:grid-cols-2">{(codePlan.projectStructure ?? []).map((item: string, index: number) => <div key={index} className="rounded-xl border bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-900"><span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-primary dark:text-emerald-300">File / folder {index + 1}</span>{item}</div>)}</div>
                </SectionCard>
                <SectionCard title="Product components" icon={Code2} description="The parts of the system, their responsibilities and the work they own.">
                  <div className="space-y-3">{(codePlan.components ?? []).map((item: string, index: number) => <div key={index} className="flex gap-3 rounded-xl border p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-200">{index + 1}</span><p className="text-sm leading-relaxed">{item}</p></div>)}</div>
                </SectionCard>
                <SectionCard title="API contracts" icon={Route} description="Routes should specify auth, validation, responses and failure behaviour.">
                  <div className="space-y-3">{(codePlan.apiRoutes ?? []).map((route: string, index: number) => <div key={index} className="rounded-xl border bg-slate-50 p-4 text-sm leading-relaxed dark:bg-slate-900"><code className="mb-2 block text-xs font-semibold text-primary dark:text-emerald-300">API / endpoint {index + 1}</code>{route}</div>)}{!codePlan.apiRoutes?.length && apiDesign.map((api: any, index: number) => <div key={index} className="rounded-xl border p-4"><div className="flex flex-wrap items-center gap-2"><Badge>{api.method || "API"}</Badge><code className="text-sm">{api.path ?? api.endpoint}</code></div><p className="mt-2 text-sm">{api.purpose ?? api.description}</p><p className="mt-2 text-xs text-muted-foreground">Request: {api.request || "Not specified"} · Response: {api.response || "Not specified"}</p></div>)}</div>
                </SectionCard>
                <SectionCard title="Data model" icon={Database} description="Collections or tables, ownership and relationships.">
                  <div className="space-y-3">{(codePlan.firestoreCollections ?? []).map((collection: string, index: number) => <div key={index} className="rounded-xl border p-4 text-sm leading-relaxed">{collection}</div>)}</div>
                </SectionCard>
              </TabsContent>

              <TabsContent value="delivery" className="mt-5 space-y-6">
                <SectionCard title="Build roadmap" icon={Rocket} description="Work ordered by dependencies, with a result that can be checked.">
                  <div className="space-y-3">{(codePlan.developmentRoadmap ?? []).map((task: string, index: number) => <div key={index} className="flex gap-3 rounded-xl border p-4"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p className="text-sm leading-relaxed">{task}</p></div>)}</div>
                </SectionCard>
                <SectionCard title="Sprint plan" icon={CalendarClock} description="Each sprint should end with something testable and demoable.">
                  <div className="grid gap-3 lg:grid-cols-2">{(codePlan.sprintPlan ?? []).map((sprint: any, index: number) => <div key={index} className="rounded-2xl border p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{sprint.sprint}</h3><Badge variant="secondary">{sprint.duration}</Badge></div><p className="mt-2 text-sm font-medium text-primary dark:text-emerald-300">{sprint.focus}</p><ul className="mt-3 space-y-2">{(sprint.deliverables ?? []).map((deliverable: string, idx: number) => <li key={idx} className="flex gap-2 text-sm leading-relaxed"><span className="text-primary">•</span>{deliverable}</li>)}</ul></div>)}</div>
                </SectionCard>
                <div className="rounded-2xl bg-slate-950 p-5 text-white dark:bg-slate-900"><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-300"><CalendarClock className="h-4 w-4" /> Estimated delivery window</p><p className="text-lg font-semibold">{codePlan.estimatedTimeline || "Timeline not specified"}</p><p className="mt-2 text-xs leading-relaxed text-slate-300">Treat this as a planning estimate. Team experience, integrations, security requirements and scope changes can affect delivery.</p></div>
              </TabsContent>

              <TabsContent value="setup" className="mt-5">
                <SectionCard title="Your first engineering moves" icon={TerminalSquare} description="A practical path from an empty repository to the first working slice.">
                  <div className="space-y-3">{(codePlan.starterBoilerplatePlan ?? []).map((step: string, index: number) => <div key={index} className="flex gap-3 rounded-xl border p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white dark:bg-white dark:text-slate-900">{index + 1}</span><p className="text-sm leading-relaxed">{step}</p></div>)}</div>
                </SectionCard>
              </TabsContent>
            </Tabs>
            </>
          )}
          </>
          )}
        </main>
      </div>
    </div>
  );
}
