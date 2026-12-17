"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  ArrowUpRight, BadgeIndianRupee, Building2, CalendarClock, CheckCircle2,
  Compass, Lightbulb, MapPin, Rocket, ShieldAlert, Sparkles, Target, Users, FileDown, ClipboardList,
} from "lucide-react";
import { FinancialSimulator } from "@/components/workspace/financial-simulator";
import { LocationIntelligencePanel } from "@/components/workspace/location-intelligence-panel";
import { PlanVersionControls } from "@/components/workspace/plan-version-controls";
import { AgentBarChart, AgentDonutChart, AgentRadarChart, AgentMilestoneTimeline } from "@/components/workspace/agent-visualizations";

type FounderPlaybookProps = {
  businessPlan: any;
  founderSynthesis?: any;
  reportReview?: any;
  validation?: any;
  projectTitle?: string;
  projectId?: string;
  reportSnapshot?: Record<string, unknown>;
};

const asList = (value: unknown): string[] => Array.isArray(value) ? value.filter(Boolean).map(String) : [];

function moneyRange(currency: string, low: unknown, high: unknown) {
  const requestedCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "INR";
  const lowValue = Number(low || 0);
  const highValue = Number(high || 0);
  try {
    const formatter = new Intl.NumberFormat(requestedCurrency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: requestedCurrency,
      maximumFractionDigits: 0,
    });
    return `${formatter.format(lowValue)} – ${formatter.format(highValue)}`;
  } catch {
    const fallback = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
    return `${requestedCurrency} ${fallback.format(lowValue)} – ${requestedCurrency} ${fallback.format(highValue)}`;
  }
}

function MetricCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint?: string; icon: any }) {
  return (
    <div className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Icon className="h-4 w-4" /></span>
      </div>
      <p className="text-lg font-bold leading-snug text-slate-900 dark:text-white">{value}</p>
      {hint && <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

function BulletList({ items, empty = "No details supplied." }: { items: unknown; empty?: string }) {
  const list = asList(items);
  if (!list.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {list.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function FounderPlaybook({ businessPlan, founderSynthesis, reportReview, validation, projectTitle, projectId, reportSnapshot }: FounderPlaybookProps) {
  const plan = businessPlan || {};
  const synthesis = founderSynthesis || {};
  const currency = plan.currency || "INR";
  const startupCosts = Array.isArray(plan.startupCosts) ? plan.startupCosts : [];
  const monthlyCosts = Array.isArray(plan.monthlyCosts) ? plan.monthlyCosts : [];
  const totalStartupLow = startupCosts.reduce((sum: number, item: any) => sum + Number(item.lowEstimate || 0), 0);
  const totalStartupHigh = startupCosts.reduce((sum: number, item: any) => sum + Number(item.highEstimate || 0), 0);
  const totalMonthlyLow = monthlyCosts.reduce((sum: number, item: any) => sum + Number(item.lowEstimate || 0), 0);
  const totalMonthlyHigh = monthlyCosts.reduce((sum: number, item: any) => sum + Number(item.highEstimate || 0), 0);
  const fixedMonthlyCosts = monthlyCosts
    .filter((item: any) => !/raw material|inventory|stock|packaging|delivery commission|cost of goods|variable|per-order|transaction fee/i.test(String(item.item ?? "")))
    .reduce((sum: number, item: any) => sum + (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2, 0);
  const location = plan.locationPlan || {};
  const phases = Array.isArray(plan.launchPhases) ? plan.launchPhases : [];
  const costMidpoint = (item: any) => (Number(item.lowEstimate || 0) + Number(item.highEstimate || 0)) / 2;
  const startupCostChart = startupCosts.map((item: any) => ({ label: String(item.item || "Setup cost"), value: costMidpoint(item) }));
  const monthlyCostChart = monthlyCosts.map((item: any) => ({ label: String(item.item || "Operating cost"), value: costMidpoint(item) }));
  const formatChartMoney = (value: number) => {
    try { return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: /^[A-Z]{3}$/.test(currency) ? currency : "INR", notation: value >= 100000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value); }
    catch { return `${currency} ${Math.round(value).toLocaleString()}`; }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 px-6 py-7 text-white sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative max-w-4xl">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge className="border border-white/20 bg-white/10 text-white hover:bg-white/10"><Sparkles className="mr-1 h-3 w-3" /> Founder playbook</Badge>
            {plan.businessType && <Badge className="border border-white/20 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/15">{plan.businessType}</Badge>}
            {plan.country && <span className="text-xs text-emerald-100/75">{plan.country} market</span>}
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">The opportunity</p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{synthesis.narrativeTitle || projectTitle || "Turn the idea into a real venture."}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">{synthesis.openingHook || plan.executiveSummary || "Your business blueprint is ready to explore."}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {projectId && <Link href={`/dashboard/projects/${projectId}/command-center`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-300"><ClipboardList className="h-4 w-4" /> Open command centre</Link>}
            {projectId && <Link href={`/dashboard/projects/${projectId}/investor-brief`} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"><FileDown className="h-4 w-4" /> Investor brief / PDF</Link>}
          </div>
          {plan.founderPitch && (
            <div className="mt-6 max-w-3xl rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-200">Your founder pitch</p>
              <p className="text-sm font-medium leading-6 text-white sm:text-base">“{plan.founderPitch}”</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-3 bg-slate-50 p-4 dark:bg-slate-900/50 sm:grid-cols-2 xl:grid-cols-4 sm:p-5">
        <MetricCard label="Initial investment" value={moneyRange(currency, totalStartupLow, totalStartupHigh)} hint="Estimated one-time launch costs" icon={BadgeIndianRupee} />
        <MetricCard label="Monthly running cost" value={moneyRange(currency, totalMonthlyLow, totalMonthlyHigh)} hint="Estimated recurring operating costs" icon={Building2} />
        <MetricCard label="Break-even target" value={plan.breakEvenAnalysis?.breakEvenSales || "Needs calculation"} hint="Sales needed to cover operating costs" icon={Target} />
        <MetricCard label="Launch horizon" value={phases[0]?.timeline || "To be planned"} hint="First stage of the launch roadmap" icon={CalendarClock} />
      </div>

      {reportReview && (
        <div className="mx-4 mt-4 rounded-2xl border p-4 sm:mx-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-sm font-semibold">Independent report quality review</div><p className="mt-1 text-xs text-slate-500">The critic checks specificity, completeness, evidence discipline, actionability and agreement between agents.</p></div>
            <Badge className={reportReview.publishable ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"}>{reportReview.publishable ? "Ready to review" : "Needs founder verification"} · {Math.round(reportReview.overallQualityScore ?? 0)}/100</Badge>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: `${Math.max(0, Math.min(100, Number(reportReview.overallQualityScore ?? 0)))}%` }} /></div>
          {reportReview.dimensionScores && <div className="mt-4"><AgentRadarChart title="Report quality profile" description="The critic evaluates report specificity, completeness, consistency, evidence discipline and usefulness. This is a report-quality score, not a business-viability score." max={100} data={Object.entries(reportReview.dimensionScores).map(([key, value]) => ({ label: key.replace(/([A-Z])/g, " $1"), value: Math.max(0, Math.min(100, Number(value) || 0)) }))} /></div>}
          {reportReview.dimensionScores && <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(reportReview.dimensionScores).map(([key, value]) => <div key={key} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-[11px] font-medium capitalize text-slate-500">{key.replace(/([A-Z])/g, " $1")}</span><strong className="text-xs tabular-nums">{Math.round(Number(value))}</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, Number(value)))}%` }} /></div></div>)}</div>}
          {(reportReview.criticalGaps ?? []).length > 0 && <p className="mt-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">Still to address: {(reportReview.criticalGaps as string[]).slice(0, 3).join(" · ")}</p>}
        </div>
      )}

      <div className="p-4 sm:p-6">
        <Tabs defaultValue="vision" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900 sm:grid-cols-5">
            <TabsTrigger value="vision" className="gap-2 py-2.5"><Lightbulb className="h-4 w-4" /> Vision</TabsTrigger>
            <TabsTrigger value="strategy" className="gap-2 py-2.5"><Target className="h-4 w-4" /> Strategy</TabsTrigger>
            <TabsTrigger value="money" className="gap-2 py-2.5"><BadgeIndianRupee className="h-4 w-4" /> Money</TabsTrigger>
            <TabsTrigger value="operations" className="gap-2 py-2.5"><Compass className="h-4 w-4" /> Operations</TabsTrigger>
            <TabsTrigger value="launch" className="gap-2 py-2.5"><Rocket className="h-4 w-4" /> Launch plan</TabsTrigger>
          </TabsList>

          <TabsContent value="vision" className="mt-5 space-y-4">
            {(synthesis.opportunityNarrative || synthesis.marketPositioning) && <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900 dark:bg-emerald-950/20"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-100"><Sparkles className="h-4 w-4" /> The opportunity, connected</div><p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{synthesis.opportunityNarrative}</p>{synthesis.marketPositioning && <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">{synthesis.marketPositioning}</p>}</div>}
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border p-5 lg:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-emerald-600" /> Why this could matter</div>
                <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{plan.whyNow || "The timing and market opportunity should be validated through customer and competitor research."}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200"><Target className="h-4 w-4" /> Customer promise</div>
                <p className="text-sm leading-7 text-emerald-950 dark:text-emerald-100">{plan.customerPromise || "Define the practical outcome customers should consistently receive."}</p>
              </div>
            </div>
            <div className="rounded-2xl border p-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><ArrowUpRight className="h-4 w-4 text-emerald-600" /> An edge worth building</div>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{plan.unfairAdvantage || "The report should identify a defensible advantage that the founder can deliberately build."}</p>
            </div>
            <Accordion type="multiple" className="rounded-2xl border px-4">
              <AccordionItem value="assumptions">
                <AccordionTrigger>What this plan is assuming</AccordionTrigger>
                <AccordionContent><BulletList items={plan.assumptions} /></AccordionContent>
              </AccordionItem>
              <AccordionItem value="limitations">
                <AccordionTrigger>What still needs real-world verification</AccordionTrigger>
                <AccordionContent><BulletList items={plan.dataLimitations} empty="No additional data limitations were listed." /></AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>

          <TabsContent value="strategy" className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border p-5"><h3 className="mb-2 text-sm font-semibold">Customer experience</h3><p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{synthesis.customerExperience || plan.customerPromise || "The customer journey will be refined as the offer is tested."}</p></div>
              <div className="rounded-2xl border p-5"><h3 className="mb-2 text-sm font-semibold">How the business earns</h3><p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{synthesis.businessModelStory || "Clarify who pays, what they pay for, how often and what creates repeat demand."}</p></div>
            </div>
            {Array.isArray(synthesis.strategicPillars) && synthesis.strategicPillars.length > 0 && <div className="grid gap-3 md:grid-cols-2">{synthesis.strategicPillars.map((pillar: any, index: number) => <div key={`${index}-${pillar.title}`} className="rounded-2xl border p-4"><div className="mb-2 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{index + 1}</span><h3 className="text-sm font-semibold">{pillar.title}</h3></div><p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{pillar.rationale}</p><p className="mt-3 text-xs"><strong>Founder action:</strong> {pillar.founderAction}</p><p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300"><strong>Proof signal:</strong> {pillar.proofSignal}</p></div>)}</div>}
            {Array.isArray(synthesis.founderDecisions) && synthesis.founderDecisions.length > 0 && <div className="rounded-2xl border p-5"><h3 className="mb-3 text-sm font-semibold">Decisions that shape the venture</h3><div className="space-y-4">{synthesis.founderDecisions.map((decision: any, index: number) => <div key={`${index}-${decision.decision}`} className="border-b pb-4 last:border-0 last:pb-0"><p className="font-semibold text-sm">{decision.decision}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{decision.rationale}</p><p className="mt-2 text-sm"><strong>Recommended path:</strong> {decision.recommendedPath}</p><p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300"><strong>Validate by:</strong> {decision.validationStep}</p></div>)}</div></div>}
            {synthesis.investorNarrative && <div className="rounded-2xl bg-slate-950 p-5 text-white dark:bg-slate-900"><h3 className="mb-2 text-sm font-semibold text-emerald-200">The investor narrative</h3><p className="text-sm leading-7 text-slate-200">{synthesis.investorNarrative}</p></div>}
          </TabsContent>

          <TabsContent value="money" className="mt-5 space-y-4">
            <div className="grid gap-4 xl:grid-cols-2">
              <AgentBarChart title="One-time investment breakdown" description="Midpoint of each AI-estimated setup-cost range. Use this to see which line items drive the launch budget." data={startupCostChart} color="#0d9488" valueFormatter={formatChartMoney} />
              <AgentDonutChart title="Monthly operating-cost mix" description="Relative share of the monthly cost estimates supplied in the plan. These are estimates, not supplier quotations." data={monthlyCostChart} valueFormatter={formatChartMoney} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border p-4">
                <div className="mb-1 text-sm font-semibold">One-time setup investment</div>
                <p className="mb-4 text-xs text-slate-500">{moneyRange(currency, totalStartupLow, totalStartupHigh)}</p>
                <div className="space-y-3">
                  {startupCosts.map((item: any, index: number) => (
                    <div key={`${index}-${item.item}`} className="border-b pb-3 last:border-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3 text-sm"><span className="font-medium">{item.item}</span><span className="shrink-0 text-right font-semibold">{moneyRange(currency, item.lowEstimate, item.highEstimate)}</span></div>
                      {item.notes && <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.notes}</p>}
                    </div>
                  ))}
                  {!startupCosts.length && <p className="text-sm text-slate-500">No setup-cost breakdown supplied.</p>}
                </div>
              </div>
              <div className="rounded-2xl border p-4">
                <div className="mb-1 text-sm font-semibold">Monthly operating budget</div>
                <p className="mb-4 text-xs text-slate-500">{moneyRange(currency, totalMonthlyLow, totalMonthlyHigh)}</p>
                <div className="space-y-3">
                  {monthlyCosts.map((item: any, index: number) => (
                    <div key={`${index}-${item.item}`} className="border-b pb-3 last:border-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3 text-sm"><span className="font-medium">{item.item}</span><span className="shrink-0 text-right font-semibold">{moneyRange(currency, item.lowEstimate, item.highEstimate)}</span></div>
                      {item.notes && <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.notes}</p>}
                    </div>
                  ))}
                  {!monthlyCosts.length && <p className="text-sm text-slate-500">No monthly-cost breakdown supplied.</p>}
                </div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-900">
                <h3 className="mb-3 text-sm font-semibold">Break-even & payback logic</h3>
                <dl className="space-y-3 text-sm">
                  <div><dt className="text-xs text-slate-500">Monthly fixed costs</dt><dd className="mt-1 font-medium">{plan.breakEvenAnalysis?.monthlyFixedCost || "Not specified"}</dd></div>
                  <div><dt className="text-xs text-slate-500">Contribution margin</dt><dd className="mt-1 font-medium">{plan.breakEvenAnalysis?.contributionMargin || "Not specified"}</dd></div>
                  <div><dt className="text-xs text-slate-500">Break-even sales</dt><dd className="mt-1 font-medium">{plan.breakEvenAnalysis?.breakEvenSales || "Not specified"}</dd></div>
                  <div><dt className="text-xs text-slate-500">Estimated payback period</dt><dd className="mt-1 font-medium">{plan.breakEvenAnalysis?.paybackPeriod || "Not specified"}</dd></div>
                </dl>
              </div>
              <div className="rounded-2xl border p-5">
                <h3 className="mb-3 text-sm font-semibold">Revenue assumptions</h3>
                <BulletList items={plan.revenueAssumptions} />
              </div>
            </div>
            <FinancialSimulator currency={currency} suggestedInvestment={(totalStartupLow + totalStartupHigh) / 2} suggestedMonthlyCosts={fixedMonthlyCosts || (totalMonthlyLow + totalMonthlyHigh) / 2} revenueModel={plan.revenueModel ?? null} />
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Financial figures are planning estimates based on stated assumptions, not supplier quotations or a guarantee of revenue. Validate rent, wages, equipment prices, margins and demand before committing capital.</p>
          </TabsContent>

          <TabsContent value="operations" className="mt-5 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><MapPin className="h-4 w-4 text-emerald-600" /> Location & premises</div>
                {location.required ? (
                  <>
                    <p className="font-semibold">{location.recommendedCity || "Location to validate"}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{location.spaceRequirement || "Space requirement not specified."}</p>
                    <p className="mt-2 text-sm"><span className="text-slate-500">Rent planning range: </span>{location.rentEstimate || "Not supplied"}</p>
                    <div className="mt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Areas to compare</p><BulletList items={location.preferredAreas} /></div>
                    <div className="mt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Site-selection checklist</p><BulletList items={location.siteSelectionCriteria} /></div>
                  </>
                ) : <p className="text-sm text-slate-600 dark:text-slate-400">A dedicated commercial premises is not required for this business model.</p>}
              </div>
              <div className="rounded-2xl border p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-emerald-600" /> People & daily operations</div>
                <BulletList items={plan.staffingAndOperations} />
              </div>
            </div>
            {location.required && <LocationIntelligencePanel city={location.recommendedCity || plan.city || ""} currency={currency} suggestedAreas={asList(location.preferredAreas)} />}
            <Accordion type="multiple" className="rounded-2xl border px-4">
              <AccordionItem value="compliance">
                <AccordionTrigger>Licences, registrations & compliance to verify</AccordionTrigger>
                <AccordionContent><BulletList items={plan.licensesAndCompliance} /></AccordionContent>
              </AccordionItem>
              <AccordionItem value="location-caveats">
                <AccordionTrigger>Location caveats and local checks</AccordionTrigger>
                <AccordionContent><BulletList items={location.caveats} empty="No location caveats were listed." /></AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>

          <TabsContent value="launch" className="mt-5 space-y-5">
            <div className="rounded-2xl border p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><Rocket className="h-4 w-4 text-emerald-600" /> From idea to opening day</div>
              <div className="space-y-4">
                {phases.map((phase: any, index: number) => (
                  <div key={`${index}-${phase.phase}`} className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{index + 1}</div>
                      {index < phases.length - 1 && <div className="mt-2 min-h-8 w-px flex-1 bg-emerald-200 dark:bg-emerald-900" />}
                    </div>
                    <div className="min-w-0 flex-1 pb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{phase.phase}</h3><Badge variant="secondary">{phase.timeline}</Badge></div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{phase.objective}</p>
                      <div className="mt-3"><BulletList items={phase.actions} /></div>
                      {phase.successSignal && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><strong>Success signal:</strong> {phase.successSignal}</p>}
                    </div>
                  </div>
                ))}
                {!phases.length && <p className="text-sm text-slate-500">A launch roadmap has not been generated yet.</p>}
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Your next 7–14 days</h3>
                <BulletList items={plan.founderNextMoves} />
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900 dark:bg-rose-950/20">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ShieldAlert className="h-4 w-4 text-rose-600" /> Risks to keep visible</h3>
                <BulletList items={plan.risks} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
        {Array.isArray(synthesis.first90Days) && synthesis.first90Days.length > 0 && <div className="mt-6"><AgentMilestoneTimeline title="First 90 days · execution rhythm" description="A founder-facing sequence of milestones, action windows and proof signals drawn from the synthesis agent." items={synthesis.first90Days.map((phase: any) => ({ label: phase.period, title: phase.milestone, detail: Array.isArray(phase.actions) ? phase.actions.slice(0, 2).join(" · ") : "", signal: phase.successMetric }))} /></div>}
        <div className="mt-6"><PlanVersionControls projectId={projectId} title={projectTitle} snapshot={reportSnapshot ?? { businessPlan: plan, founderSynthesis: synthesis, reportReview: reportReview ?? null, validation: validation ?? null }} /></div>
      </div>
    </section>
  );
}
