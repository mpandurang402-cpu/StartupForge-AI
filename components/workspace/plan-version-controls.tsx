"use client";

import { useEffect, useState } from "react";
import { BookmarkPlus, Clock3, Loader2, RotateCcw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getPlanVersions, restorePlanVersion, savePlanVersion, type PlanVersion } from "@/services/founder-tools.service";
import { toast } from "sonner";
import { scoreOutOfTen } from "@/src/lib/utils/score";

export function PlanVersionControls({ projectId, title, snapshot }: { projectId?: string; title?: string; snapshot: Record<string, unknown> }) {
  const { user } = useAuth();
  const [versions, setVersions] = useState<PlanVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [compareVersionId, setCompareVersionId] = useState<string | null>(null);

  const loadVersions = async () => {
    if (!projectId || !user) return;
    setLoading(true);
    try { setVersions(await getPlanVersions(projectId, user.uid)); }
    catch (error) { console.error("Unable to load plan versions:", error); }
    finally { setLoading(false); }
  };

  useEffect(() => { void loadVersions(); }, [projectId, user]);

  const handleSave = async () => {
    if (!projectId || !user || saving) return;
    setSaving(true);
    try {
      const label = `${title || "Founder plan"} · ${new Date().toLocaleDateString()}`;
      await savePlanVersion(projectId, user.uid, label, snapshot);
      await loadVersions();
      toast.success("Plan snapshot saved");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save this version"); }
    finally { setSaving(false); }
  };

  const handleRestore = async (version: PlanVersion) => {
    if (!user || restoringId) return;
    if (!window.confirm(`Restore “${version.title}”? The current generated plan will be replaced, while this saved snapshot stays in history.`)) return;
    setRestoringId(version.id);
    try {
      await restorePlanVersion(version, user.uid);
      toast.success("Saved version restored");
      window.location.reload();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not restore this version"); }
    finally { setRestoringId(null); }
  };


  const currentSummary = summarizeSnapshot(snapshot);
  const compareVersion = versions.find((version) => version.id === compareVersionId) ?? null;
  const compareSummary = compareVersion ? summarizeSnapshot(compareVersion.snapshot) : null;

  if (!projectId || !user) return null;
  return (
    <div className="rounded-2xl border bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4 text-primary" /> Plan version history</div><p className="mt-1 text-xs text-muted-foreground">Save a checkpoint before changing your business model, assumptions or strategy.</p></div>
        <button onClick={() => void handleSave()} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600">{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookmarkPlus className="h-3.5 w-3.5" />}{saving ? "Saving..." : "Save snapshot"}</button>
      </div>
      <div className="mt-4 space-y-2">
        {loading ? <p className="text-xs text-muted-foreground">Loading saved versions...</p> : versions.length === 0 ? <p className="rounded-lg bg-slate-50 p-3 text-xs text-muted-foreground dark:bg-slate-900">No snapshots saved yet. Save one to create a comparison point before your next iteration.</p> : versions.slice(0, 5).map((version) => (
          <div key={version.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 dark:border-slate-800">
            <div><p className="text-xs font-semibold">{version.title}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{version.createdAt.toLocaleString()}</p></div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCompareVersionId((current) => current === version.id ? null : version.id)} className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-900">{compareVersionId === version.id ? "Close comparison" : "Compare"}</button>
              <button onClick={() => void handleRestore(version)} disabled={!!restoringId} className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-50 disabled:opacity-50 dark:hover:bg-slate-900">{restoringId === version.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />} Restore</button>
            </div>
          </div>
        ))}
      </div>
      {compareVersion && compareSummary && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
          <div className="mb-3 text-sm font-semibold">Current plan vs. {compareVersion.title}</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ComparisonColumn title="Current plan" summary={currentSummary} />
            <ComparisonColumn title="Saved version" summary={compareSummary} />
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Investment and monthly cost totals are midpoint estimates from the saved cost ranges. Score is the saved validation agent's holistic assessment.</p>
        </div>
      )}
    </div>
  );
}

function summarizeSnapshot(snapshot: Record<string, unknown>) {
  const plan = (snapshot.businessPlan ?? {}) as Record<string, any>;
  const startupCosts = Array.isArray(plan.startupCosts) ? plan.startupCosts : [];
  const monthlyCosts = Array.isArray(plan.monthlyCosts) ? plan.monthlyCosts : [];
  const midpointTotal = (items: any[]) => items.reduce((sum, item) => sum + (Number(item.lowEstimate ?? 0) + Number(item.highEstimate ?? 0)) / 2, 0);
  const validation = (snapshot.validation ?? {}) as Record<string, any>;
  return {
    currency: String(plan.currency ?? "INR"),
    investment: midpointTotal(startupCosts),
    monthlyCost: midpointTotal(monthlyCosts),
    score: Number(validation.overallStartupScore ?? 0),
  };
}

function ComparisonColumn({ title, summary }: { title: string; summary: { currency: string; investment: number; monthlyCost: number; score: number } }) {
  const format = (value: number) => {
    try { return new Intl.NumberFormat(summary.currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: /^[A-Z]{3}$/.test(summary.currency) ? summary.currency : "INR", maximumFractionDigits: 0 }).format(value); }
    catch { return `${summary.currency} ${Math.round(value).toLocaleString()}`; }
  };
  return (
    <div className="rounded-lg border bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="space-y-2 text-xs"><div className="flex justify-between gap-2"><span className="text-muted-foreground">Initial investment</span><strong>{format(summary.investment)}</strong></div><div className="flex justify-between gap-2"><span className="text-muted-foreground">Monthly costs</span><strong>{format(summary.monthlyCost)}</strong></div><div className="flex justify-between gap-2"><span className="text-muted-foreground">Readiness rating</span><strong>{scoreOutOfTen(summary.score)}/10</strong></div></div>
    </div>
  );
}
