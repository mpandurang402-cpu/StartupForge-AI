"use client";

import { AgentReportHeader } from "@/components/workspace/agent-report-header";

import { useEffect, useState } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { SectionCard } from "@/components/workspace/section-card";
import { CheckCircle2, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { getProjectReport } from "@/services/project.service";
import { scoreOutOfTen, scorePercent, scoreRating } from "@/src/lib/utils/score";
import { getScoreBand } from "@/src/lib/utils/scoring";
import { AgentRadarChart, AgentBarChart, AgentMetricGrid, AgentScoreGauge } from "@/components/workspace/agent-visualizations";

export default function ValidationPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [validation, setValidation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const report = await getProjectReport(projectId, user.uid);
        setValidation((report as any)?.validation ?? null);
      } catch (err: any) {
        setError(err.message || "Failed to load validation");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId, user]);

  const getColorClasses = (color: string) => {
    const colors: Record<string, { text: string; bg: string }> = {
      violet: { text: "text-primary", bg: "from-emerald-600 to-teal-600" },
      blue: { text: "text-blue-600 dark:text-blue-400", bg: "from-blue-600 to-cyan-600" },
      amber: { text: "text-amber-600 dark:text-amber-400", bg: "from-amber-600 to-orange-600" },
      green: { text: "text-green-600 dark:text-green-400", bg: "from-green-600 to-emerald-600" },
    };
    return colors[color];
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 xl:p-8">
          <AgentReportHeader projectId={projectId} eyebrow="Agent 03 · Venture reality check" title="Challenge the business case." description="Separate the attractive parts of the idea from the assumptions that still need proof. The score is a current judgement—not a promise of success." icon={CheckCircle2} step={3} accent="amber" insight="A useful validation is allowed to be tough. It should tell the founder exactly what evidence would change the verdict." />
          {validation && <>
            <AgentScoreGauge value={scoreRating(validation.overallStartupScore)} label="Holistic venture rating" detail="Independent overall judgement from the validation agent. The diagnostic dimensions below explain the strengths and risks behind it." />
            <AgentMetricGrid items={[
              { label: "Evidence confidence", value: `${scoreOutOfTen(validation.scoreConfidence)}/10`, detail: "Reliability of the information available" },
              { label: "Open evidence gaps", value: validation.evidenceGaps?.length ?? 0, detail: "Unknowns that could change the verdict" },
              { label: "Risk-reduction tests", value: validation.experimentsToRun?.length ?? 0, detail: "Experiments proposed for the founder" },
              { label: "Recommendations", value: validation.recommendations?.length ?? 0, detail: "Actions suggested by the reviewer" },
            ]} />
          </>}


          {validation && !loading && (() => {
            const overallBand = getScoreBand(scorePercent(validation.overallStartupScore ?? 0));
            return (
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-5 dark:border-emerald-900 dark:from-emerald-950/30 dark:to-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary dark:text-emerald-300">Holistic venture rating</p>
                    <h2 className="mt-1 text-xl font-bold text-foreground">{overallBand.label}</h2>
                    <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground dark:text-slate-300">{overallBand.description}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-white/80 px-4 py-3 text-right dark:border-emerald-900 dark:bg-slate-950/70">
                    <p className="text-3xl font-black tracking-tight text-primary dark:text-emerald-300">{scoreOutOfTen(validation.overallStartupScore)}<span className="ml-1 text-sm font-semibold text-muted-foreground">/10</span></p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Current assessment</p>
                  </div>
                </div>
                <p className="mt-4 border-t border-emerald-200/70 pt-3 text-xs leading-relaxed text-muted-foreground dark:border-emerald-900 dark:text-muted-foreground">The overall score is a holistic judgement, not an average of the component bars. Evidence confidence is displayed separately. A new assessment can change as the business model and supporting evidence improve.</p>
              </div>
            );
          })()}

          {/* Scores Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: "Startup Score", value: validation?.overallStartupScore ?? 0, color: "violet" },
              { label: "Feasibility Score", value: validation?.feasibility ?? 0, color: "blue" },
              { label: "Competitive Edge", value: validation?.competitionScore ?? 0, color: "amber" },
              { label: "Market Need", value: validation?.marketNeedScore ?? 0, color: "green" },
              { label: "Revenue Potential", value: validation?.revenuePotential ?? 0, color: "violet" },
              { label: "Execution Ease", value: validation ? 100 - scorePercent(validation.technicalComplexity ?? 0) : 0, color: "amber" },
            ].map((score) => {
              const colors = getColorClasses(score.color);
              return (
                <SectionCard key={score.label} title={score.label}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className={`text-5xl font-bold ${colors.text}`}>{scoreOutOfTen(score.value)}<span className="ml-1 text-base font-semibold text-muted-foreground">/10</span></p>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${colors.bg} rounded-full transition-all duration-500`}
                        style={{ width: `${scorePercent(score.value)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-medium text-muted-foreground"><span>0</span><span>10</span></div>
                  </div>
                </SectionCard>
              );
            })}
          </div>

          {validation && !loading && (
            <div className="grid gap-4 xl:grid-cols-2">
              <AgentRadarChart
                title="Venture capability radar"
                description="Each axis is the agent's current assessment on a 0–10 scale. Execution ease is the inverse of operational/technical complexity."
                data={[
                  { label: "Market need", value: Number(scoreRating(validation.marketNeedScore).toFixed(1)) },
                  { label: "Competitive edge", value: Number(scoreRating(validation.competitionScore).toFixed(1)) },
                  { label: "Feasibility", value: Number(scoreRating(validation.feasibility).toFixed(1)) },
                  { label: "Execution ease", value: Number((10 - scoreRating(validation.technicalComplexity)).toFixed(1)) },
                  { label: "Revenue potential", value: Number(scoreRating(validation.revenuePotential).toFixed(1)) },
                ]}
              />
              <AgentBarChart
                title="Dimension-by-dimension assessment"
                description="Diagnostic scores provide context for the independent overall judgement; they are not averaged to create it."
                color="#0d9488"
                data={[
                  { label: "Market need", value: Number(scoreRating(validation.marketNeedScore).toFixed(1)) },
                  { label: "Competitive edge", value: Number(scoreRating(validation.competitionScore).toFixed(1)) },
                  { label: "Feasibility", value: Number(scoreRating(validation.feasibility).toFixed(1)) },
                  { label: "Execution ease", value: Number((10 - scoreRating(validation.technicalComplexity)).toFixed(1)) },
                  { label: "Revenue potential", value: Number(scoreRating(validation.revenuePotential).toFixed(1)) },
                ]}
              />
            </div>
          )}

          {validation && !loading && (
            <SectionCard title="How the score was judged" icon={TrendingUp}>
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Evidence confidence</p>
                  <p className="text-2xl font-bold">{scoreOutOfTen(validation.scoreConfidence ?? 0)}<span className="ml-1 text-sm font-medium text-muted-foreground">/10</span></p>
                </div>
                <p className="min-w-[220px] flex-1 text-sm leading-relaxed text-muted-foreground dark:text-slate-300">Confidence measures how much usable evidence was available. It is not the likelihood that the business will succeed.</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {[
                  ["Market need", validation.scoreRationale?.marketNeed],
                  ["Competitive edge", validation.scoreRationale?.competitivePosition],
                  ["Feasibility", validation.scoreRationale?.feasibility],
                  ["Revenue potential", validation.scoreRationale?.revenuePotential],
                  ["Execution complexity", validation.scoreRationale?.executionComplexity],
                  ["Overall judgement", validation.scoreRationale?.overall],
                ].filter(([, reason]) => Boolean(reason)).map(([label, reason]) => (
                  <div key={String(label)} className="rounded-xl border p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{String(reason)}</p>
                  </div>
                ))}
              </div>
              {(validation.evidenceGaps ?? []).length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">Evidence still missing</p>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-amber-950 dark:text-amber-100">
                    {validation.evidenceGaps.map((gap: string, index: number) => <li key={index}>{gap}</li>)}
                  </ul>
                </div>
              )}
            </SectionCard>
          )}

          {/* Key Insights */}
          {loading ? (
            <div className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading validation...</div>
          ) : error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : (
          <>
            <SectionCard title="Key Insights" icon={CheckCircle2}>
              <div className="grid gap-4">
                {(validation?.recommendations ?? []).map((insight: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-4 rounded-lg bg-secondary/60"
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                    <p className="text-sm flex-1">{insight}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Founder verdict */}
            <SectionCard title="Founder verdict" icon={TrendingUp}>
              <div className="space-y-4">
                <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{validation?.founderVerdict || "The founder verdict will appear here once the validation agent has completed its assessment."}</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary dark:text-emerald-300">Strongest advantage</p>
                    <p className="text-sm leading-relaxed">{validation?.strongestAdvantage || "Not identified yet."}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">Biggest unknown</p>
                    <p className="text-sm leading-relaxed">{validation?.biggestUnknown || "Not identified yet."}</p>
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Experiments that reduce risk</h3>
                  <div className="grid gap-2">
                    {(validation?.experimentsToRun ?? []).map((experiment: string, index: number) => (
                      <div key={index} className="flex gap-3 rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold dark:bg-slate-700">{index + 1}</span>
                        <p>{experiment}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {validation?.milestoneToEarnNextScore && <p className="rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-white dark:bg-slate-900"><strong>Next milestone to improve the score:</strong> {validation.milestoneToEarnNextScore}</p>}
              </div>
            </SectionCard>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
