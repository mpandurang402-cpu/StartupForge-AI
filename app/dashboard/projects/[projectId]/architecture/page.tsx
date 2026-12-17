"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Boxes, Layers, Workflow, Server, ShieldCheck, FolderTree, Database, Gauge } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { AgentBarChart, AgentDonutChart, AgentMetricGrid } from "@/components/workspace/agent-visualizations";

export default function ArchitecturePage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [architecture, setArchitecture] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        setArchitecture((report as any)?.architecture ?? null);
      } catch (err: any) {
        setError(err.message || "Failed to load architecture");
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
          <AgentReportHeader projectId={projectId} eyebrow="Agent 04 · Solution design" title="Design how the product works." description="Explore the technology layers, system boundaries, data responsibilities and safeguards behind the digital parts of the venture." icon={Boxes} step={4} accent="blue" insight="Choose the simplest dependable architecture that supports the first real customer workflow." />
          {architecture && <AgentMetricGrid items={[
            { label: "Architecture layers", value: [architecture.frontend, architecture.backend, architecture.database, architecture.authentication, architecture.hosting, architecture.security].filter((value: any) => Array.isArray(value) && value.length > 0).length, detail: "Layers with explicit recommendations" },
            { label: "API contracts", value: architecture.apiDesign?.length ?? 0, detail: "Interfaces described in the design" },
            { label: "Data entities", value: architecture.databaseDesign?.length ?? 0, detail: "Collections or tables modelled" },
            { label: "Security controls", value: architecture.security?.length ?? 0, detail: "Controls to include in implementation" },
          ]} />}


          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading architecture...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : !architecture ? (
            <SectionCard title="Technical planning is not part of this blueprint" icon={Boxes}>
              <p className="text-sm leading-relaxed text-muted-foreground">This venture is being planned as an operating business rather than a software product. Startup Forge AI has prioritised market validation, financial feasibility, location, staffing and launch operations. A full technical architecture is generated only when software is central to the business model.</p>
            </SectionCard>
          ) : (
          <>
          <div className="grid gap-4 lg:grid-cols-2">
            <AgentBarChart
              title="Architecture coverage by layer"
              description="Counts the concrete technologies or controls listed for each architecture layer."
              data={[
                { label: "Frontend", value: architecture.frontend?.length ?? 0 },
                { label: "Backend", value: architecture.backend?.length ?? 0 },
                { label: "Database", value: architecture.database?.length ?? 0 },
                { label: "Authentication", value: architecture.authentication?.length ?? 0 },
                { label: "Hosting", value: architecture.hosting?.length ?? 0 },
                { label: "Security", value: architecture.security?.length ?? 0 },
              ]}
            />
            <AgentDonutChart
              title="API method mix"
              description="Breakdown of the API methods specified in the architecture plan."
              data={Object.entries((architecture.apiDesign ?? []).reduce((counts: Record<string, number>, api: any) => { const method = String(api.method || "Unspecified").toUpperCase(); counts[method] = (counts[method] ?? 0) + 1; return counts; }, {})).map(([label, value]) => ({ label, value: Number(value) }))}
            />
          </div>

          {/* Tech Stack */}
          <SectionCard title="Tech Stack" icon={Layers}>
            <div className="grid gap-6">
              {Object.entries({
                frontend: architecture?.frontend ?? [],
                backend: architecture?.backend ?? [],
                database: architecture?.database ?? [],
                auth: architecture?.authentication ?? [],
              }).map(([category, technologies]) => (
                <div key={category}>
                  <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(technologies as string[]).map((tech, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="px-3 py-1.5 text-sm font-medium"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* APIs */}
          <SectionCard title="API Architecture" icon={Workflow}>
            <div className="space-y-4">
              {(architecture?.apiDesign ?? []).map((api: any, index: number) => (
                <div
                  key={index}
                  className="p-5 rounded-xl border bg-secondary/60 dark:border-slate-800"
                >
                  <h3 className="font-semibold text-lg mb-2">{api.path ?? api.name}</h3>
                  <p className="text-sm text-muted-foreground">{api.purpose ?? api.description}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Infrastructure */}
          <SectionCard title="Infrastructure" icon={Server}>
            <div className="space-y-3">
              {(architecture?.infrastructure ?? []).map((item: string, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 rounded-lg bg-secondary/60"
                >
                  <div className="h-2 w-2 rounded-full bg-emerald-600 mt-2" />
                  <p className="text-sm flex-1">{item}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Security & trust boundaries" icon={ShieldCheck}>
              <div className="space-y-3">{(architecture?.security ?? []).map((item: string, index: number) => <div key={index} className="rounded-xl border bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-900">{item}</div>)}{(architecture?.authentication ?? []).map((item: string, index: number) => <div key={`auth-${index}`} className="rounded-xl border border-emerald-100 p-3 text-sm leading-relaxed dark:border-emerald-900">{item}</div>)}</div>
            </SectionCard>
            <SectionCard title="Hosting & scalability" icon={Gauge}>
              <div className="space-y-3">{[...(architecture?.hosting ?? []), ...(architecture?.scalability ?? [])].map((item: string, index: number) => <div key={index} className="rounded-xl border bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-900">{item}</div>)}</div>
            </SectionCard>
          </div>

          <Accordion type="multiple" className="rounded-2xl border bg-white px-5 dark:bg-slate-950">
            <AccordionItem value="api-contracts">
              <AccordionTrigger><span className="flex items-center gap-2"><Workflow className="h-4 w-4" /> API contracts and failure behaviour</span></AccordionTrigger>
              <AccordionContent><div className="space-y-3">{(architecture?.apiDesign ?? []).map((api: any, index: number) => <div key={index} className="rounded-xl border p-4"><div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{api.method}</Badge><code className="text-sm">{api.path}</code></div><p className="mt-2 text-sm">{api.purpose}</p><p className="mt-2 text-xs text-muted-foreground">Request: {api.request}</p><p className="mt-1 text-xs text-muted-foreground">Response: {api.response}</p></div>)}</div></AccordionContent>
            </AccordionItem>
            <AccordionItem value="database-design">
              <AccordionTrigger><span className="flex items-center gap-2"><Database className="h-4 w-4" /> Database entities and indexes</span></AccordionTrigger>
              <AccordionContent><div className="grid gap-3 md:grid-cols-2">{(architecture?.databaseDesign ?? []).map((item: any, index: number) => <div key={index} className="rounded-xl border p-4"><h3 className="font-semibold">{item.collection}</h3><p className="mt-1 text-sm text-muted-foreground">{item.purpose}</p><p className="mt-3 text-xs font-semibold uppercase tracking-wide">Fields</p><div className="mt-1 flex flex-wrap gap-1">{(item.fields ?? []).map((field: string, idx: number) => <Badge key={idx} variant="outline">{field}</Badge>)}</div><p className="mt-3 text-xs font-semibold uppercase tracking-wide">Indexes</p><ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-muted-foreground">{(item.indexes ?? []).map((value: string, idx: number) => <li key={idx}>{value}</li>)}</ul></div>)}</div></AccordionContent>
            </AccordionItem>
            <AccordionItem value="folder-structure">
              <AccordionTrigger><span className="flex items-center gap-2"><FolderTree className="h-4 w-4" /> Folder structure and ownership</span></AccordionTrigger>
              <AccordionContent><div className="space-y-2">{(architecture?.folderStructure ?? []).map((folder: any, index: number) => <div key={index} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><p className="font-mono text-sm font-semibold">{folder.name}</p><p className="mt-1 text-sm text-muted-foreground">{folder.purpose}</p>{(folder.children ?? []).length > 0 && <ul className="mt-2 space-y-1 border-l pl-4 text-xs text-muted-foreground">{folder.children.map((child: any, idx: number) => <li key={idx}><span className="font-mono">{child.name}</span> — {child.purpose}</li>)}</ul>}</div>)}</div></AccordionContent>
            </AccordionItem>
          </Accordion>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
