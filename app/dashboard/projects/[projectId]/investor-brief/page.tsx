"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getProject, getProjectReport } from "@/services/project.service";
import { ArrowLeft, Download, Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentBarChart, AgentDonutChart } from "@/components/workspace/agent-visualizations";

function safeList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(Boolean).map(String) : [];
}

function currencyText(currency: string, value: number) {
  try { return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: /^[A-Z]{3}$/.test(currency) ? currency : "INR", maximumFractionDigits: 0 }).format(value); }
  catch { return `${currency} ${Math.round(value).toLocaleString()}`; }
}

export default function InvestorBriefPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const { user } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) return;
      try {
        const [projectData, reportData] = await Promise.all([getProject(projectId, user.uid), getProjectReport(projectId, user.uid)]);
        if (!cancelled) { setProject(projectData); setReport(reportData); }
      } finally { if (!cancelled) setLoading(false); }
    };
    void load();
    return () => { cancelled = true; };
  }, [projectId, user]);

  const plan = report?.businessPlan ?? {};
  const synthesis = report?.founderSynthesis ?? {};
  const research = report?.research ?? {};
  const startupCosts = Array.isArray(plan.startupCosts) ? plan.startupCosts : [];
  const monthlyCosts = Array.isArray(plan.monthlyCosts) ? plan.monthlyCosts : [];
  const totalStartup = useMemo(() => startupCosts.reduce((sum: number, item: any) => sum + (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2, 0), [startupCosts]);
  const totalMonthly = useMemo(() => monthlyCosts.reduce((sum: number, item: any) => sum + (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2, 0), [monthlyCosts]);
  const currency = plan.currency || "INR";

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="print:hidden"><DashboardNavbar /></div>
        <div className="flex">
          <div className="print:hidden"><WorkspaceSidebar projectId={projectId} /></div>
          <main className="min-w-0 flex-1 p-6 lg:p-8">
            <div className="print:hidden mb-5 flex flex-wrap items-center justify-between gap-3"><Link href={`/dashboard/projects/${projectId}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Back to founder playbook</Link><Button onClick={() => window.print()} className="gap-2 bg-emerald-700 hover:bg-emerald-600"><Printer className="h-4 w-4" /> Print / Save as PDF <Download className="h-4 w-4" /></Button></div>
            {loading ? <div className="flex items-center justify-center py-24 text-muted-foreground"><Loader2 className="mr-3 h-5 w-5 animate-spin" /> Preparing investor brief...</div> : !project ? <p className="rounded-xl border p-6 text-sm text-muted-foreground">Project not found.</p> : (
              <article className="investor-brief mx-auto max-w-5xl space-y-7 rounded-3xl border bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
                <header className="border-b pb-7 dark:border-slate-800"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Startup Forge AI · Investor Brief</p><h1 className="mt-3 text-4xl font-bold tracking-tight">{project.title}</h1><p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground dark:text-slate-300">{synthesis.openingHook || plan.executiveSummary || project.idea}</p><div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">{project.industry}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">{project.city || project.country || "Location to decide"}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">{plan.businessType || project.businessModel || "Business model to validate"}</span></div></header>
                <section><h2 className="text-lg font-bold">The opportunity</h2><p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">{synthesis.opportunityNarrative || research.marketThesis || plan.whyNow || "Opportunity thesis is not available yet."}</p><p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">{synthesis.marketPositioning || plan.customerPromise || "Positioning will be refined through customer validation."}</p></section>
                <section className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs text-slate-300">Estimated initial investment</p><p className="mt-2 text-xl font-bold">{currencyText(currency, totalStartup)}</p></div><div className="rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs text-slate-300">Estimated monthly cost</p><p className="mt-2 text-xl font-bold">{currencyText(currency, totalMonthly)}</p></div><div className="rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs text-slate-300">Break-even sales</p><p className="mt-2 text-xl font-bold">{plan.breakEvenAnalysis?.breakEvenSales || "Not yet calculated"}</p></div></section>
                <section><h2 className="text-lg font-bold">Market and customer</h2><p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">{research.customerInsight || synthesis.customerExperience || "Customer insight is not available yet."}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground dark:text-slate-300">{safeList(research.opportunities).slice(0, 5).map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></section>
                <section><h2 className="text-lg font-bold">Business model and execution</h2><p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">{synthesis.businessModelStory || plan.founderPitch || "Business model details are still being developed."}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground dark:text-slate-300">{safeList(plan.staffingAndOperations).slice(0, 6).map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></section>
                <section><h2 className="text-lg font-bold">Investment use and key assumptions</h2><div className="mt-3 grid gap-4 lg:grid-cols-2"><AgentBarChart title="Initial capital allocation" description="Midpoint of the current setup-cost ranges. Confirm each amount against quotes before committing funds." color="#0d9488" data={startupCosts.map((item: any) => ({ label: String(item.item || "Setup cost"), value: (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2 }))} valueFormatter={(value) => currencyText(currency, value)} /><AgentDonutChart title="Monthly operating-cost mix" description="Estimated share of recurring costs from the current business plan." data={monthlyCosts.map((item: any) => ({ label: String(item.item || "Operating cost"), value: (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2 }))} valueFormatter={(value) => currencyText(currency, value)} /></div><div className="mt-3 grid gap-3 md:grid-cols-2"><div className="rounded-xl border p-4"><h3 className="mb-2 text-sm font-semibold">Initial investment categories</h3>{startupCosts.slice(0, 10).map((item: any, index: number) => <div key={index} className="flex justify-between gap-3 border-b py-2 text-xs last:border-0"><span>{item.item}</span><strong className="text-right">{currencyText(currency, (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2)}</strong></div>)}</div><div className="rounded-xl border p-4"><h3 className="mb-2 text-sm font-semibold">Main risks to resolve</h3><ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed">{safeList(plan.risks).slice(0, 8).map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></div></div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">All financial amounts are planning estimates until validated against current local quotations, actual demand, supplier terms and applicable professional advice. Unverified assumptions should not be represented as investor commitments.</p></section>
                <section><h2 className="text-lg font-bold">Next 90 days</h2><div className="mt-3 grid gap-3 md:grid-cols-3">{(Array.isArray(synthesis.first90Days) ? synthesis.first90Days : []).map((phase: any, index: number) => <div key={index} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs font-bold uppercase tracking-wide text-primary">{phase.period}</p><p className="mt-2 text-sm font-semibold">{phase.milestone}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{phase.successMetric}</p></div>)}</div></section>
                <footer className="border-t pt-4 text-[10px] text-muted-foreground dark:border-slate-800">Generated with Startup Forge AI. This brief supports planning and discussion; it is not an offer to sell securities, financial advice, legal advice or a guarantee of business performance.</footer>
              </article>
            )}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
