"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { Database, Table } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { AgentBarChart, AgentMetricGrid } from "@/components/workspace/agent-visualizations";

export default function DatabasePage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [database, setDatabase] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        setDatabase((report as any)?.database ?? null);
      } catch (err: any) {
        setError(err.message || "Failed to load database schema");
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
          <AgentReportHeader projectId={projectId} eyebrow="Engineering · Data foundation" title="Make the venture’s data understandable." description="Inspect the core records, ownership boundaries and relationships that support the digital product." icon={Database} step={4} accent="blue" insight="Good data design makes critical business records easy to secure, query, audit and evolve." />
          {database && <AgentMetricGrid items={[
            { label: "Data entities", value: Array.isArray(database) ? database.length : database.collections?.length ?? database.tables?.length ?? 0, detail: "Collections or tables in the current design" },
            { label: "Fields modelled", value: Array.isArray(database) ? database.reduce((sum: number, item: any) => sum + (item.fields?.length ?? 0), 0) : 0, detail: "Attributes mapped across entities" },
            { label: "Indexes", value: Array.isArray(database) ? database.reduce((sum: number, item: any) => sum + (item.indexes?.length ?? 0), 0) : (database.collections ?? database.tables ?? []).reduce((sum: number, item: any) => sum + (item.indexes?.length ?? 0), 0), detail: "Declared access paths" },
          ]} columns={3} />}


          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading database design...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : (
          <>
          {Array.isArray(database) && database.length > 0 && (
            <AgentBarChart
              title="Data model footprint"
              description="Number of fields defined for each collection/table. Larger entities deserve particular attention for ownership, validation and indexing."
              color="#0ea5e9"
              data={database.map((table: any) => ({ label: table.collection ?? table.name ?? "Unnamed table", value: Array.isArray(table.fields) ? table.fields.length : 0 }))}
            />
          )}

          {/* Database Tables */}
          <SectionCard title="Database Tables" icon={Database}>
            <div className="space-y-6">
              {(database ?? []).map((table: any, index: number) => (
                <div
                  key={index}
                  className="p-5 rounded-xl border bg-secondary/60 dark:border-slate-800 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Table className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold text-lg font-mono">{table.collection ?? table.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">{table.purpose ?? table.description}</p>
                    </div>
                    <Badge variant="secondary">{(table.fields ?? []).length} fields</Badge>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-3">Fields</p>
                    <div className="flex flex-wrap gap-2">
                      {(table.fields ?? []).map((field: string, idx: number) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="font-mono text-xs px-3 py-1"
                        >
                          {field}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
