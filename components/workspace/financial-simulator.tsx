"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, IndianRupee, SlidersHorizontal, TrendingUp } from "lucide-react";
import { AgentBarChart } from "@/components/workspace/agent-visualizations";

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: /^[A-Z]{3}$/.test(currency) ? currency : "INR",
      maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString()}`;
  }
}

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">{value.toLocaleString()}{suffix ?? ""}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-emerald-600"
      />
      <span className="flex justify-between text-[10px] text-slate-400"><span>{min.toLocaleString()}{suffix ?? ""}</span><span>{max.toLocaleString()}{suffix ?? ""}</span></span>
    </label>
  );
}

export function FinancialSimulator({
  currency = "INR",
  suggestedInvestment = 0,
  suggestedMonthlyCosts = 0,
  revenueModel,
}: {
  currency?: string;
  suggestedInvestment?: number;
  suggestedMonthlyCosts?: number;
  revenueModel?: { volumeLabel?: string; volume?: number; revenueLabel?: string; revenuePerUnit?: number; periodsPerMonth?: number; periodLabel?: string; grossMarginPercent?: number; assumptions?: string[] } | null;
}) {
  const [volume, setVolume] = useState(Math.max(0, Math.round(Number(revenueModel?.volume ?? 0))));
  const [revenuePerUnit, setRevenuePerUnit] = useState(Math.max(0, Math.round(Number(revenueModel?.revenuePerUnit ?? 0))));
  const [grossMargin, setGrossMargin] = useState(Math.max(0, Math.min(100, Number(revenueModel?.grossMarginPercent ?? 0))));
  const [periodsPerMonth, setPeriodsPerMonth] = useState(Math.max(0, Math.min(31, Number(revenueModel?.periodsPerMonth ?? 0))));
  const volumeLabel = revenueModel?.volumeLabel || "Business units per period";
  const revenueLabel = revenueModel?.revenueLabel || "Revenue per unit";
  const periodLabel = revenueModel?.periodLabel || "Periods per month";
  const hasModelledDrivers = Number(revenueModel?.volume ?? 0) > 0 && Number(revenueModel?.revenuePerUnit ?? 0) > 0 && Number(revenueModel?.grossMarginPercent ?? 0) > 0 && Number(revenueModel?.periodsPerMonth ?? 0) > 0;
  const volumeMax = Math.max(500, Math.ceil(volume * 2), 10000);
  const revenueMax = Math.max(5000, Math.ceil(revenuePerUnit * 2), 20000);
  const [monthlyFixedCosts, setMonthlyFixedCosts] = useState(Math.max(0, Math.round(suggestedMonthlyCosts || 0)));
  const [initialInvestment, setInitialInvestment] = useState(Math.max(0, Math.round(suggestedInvestment || 0)));
  const [scenario, setScenario] = useState<"conservative" | "base" | "optimistic">("base");

  useEffect(() => {
    setVolume(Math.max(0, Math.round(Number(revenueModel?.volume ?? 0))));
    setRevenuePerUnit(Math.max(0, Math.round(Number(revenueModel?.revenuePerUnit ?? 0))));
    setGrossMargin(Math.max(0, Math.min(100, Number(revenueModel?.grossMarginPercent ?? 0))));
    setPeriodsPerMonth(Math.max(0, Math.min(31, Number(revenueModel?.periodsPerMonth ?? 0))));
  }, [revenueModel?.volume, revenueModel?.revenuePerUnit, revenueModel?.grossMarginPercent, revenueModel?.periodsPerMonth]);

  useEffect(() => {
    setMonthlyFixedCosts(Math.max(0, Math.round(suggestedMonthlyCosts || 0)));
    setInitialInvestment(Math.max(0, Math.round(suggestedInvestment || 0)));
  }, [suggestedMonthlyCosts, suggestedInvestment]);

  const calculations = useMemo(() => {
    const multiplier = scenario === "conservative" ? 0.7 : scenario === "optimistic" ? 1.25 : 1;
    const effectiveVolume = volume * multiplier;
    const monthlyRevenue = effectiveVolume * revenuePerUnit * periodsPerMonth;
    const grossProfit = monthlyRevenue * (grossMargin / 100);
    const operatingSurplus = grossProfit - monthlyFixedCosts;
    const breakEvenRevenue = grossMargin > 0 ? monthlyFixedCosts / (grossMargin / 100) : 0;
    const breakEvenVolume = revenuePerUnit > 0 && periodsPerMonth > 0
      ? breakEvenRevenue / revenuePerUnit / periodsPerMonth
      : 0;
    const paybackMonths = operatingSurplus > 0 && initialInvestment > 0 ? initialInvestment / operatingSurplus : null;
    return { effectiveVolume, monthlyRevenue, grossProfit, operatingSurplus, breakEvenRevenue, breakEvenVolume, paybackMonths };
  }, [scenario, volume, revenuePerUnit, periodsPerMonth, grossMargin, monthlyFixedCosts, initialInvestment]);

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/60 p-5 dark:border-emerald-900 dark:from-slate-950 dark:to-emerald-950/20">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="h-4 w-4 text-emerald-600" /> Interactive financial simulator</div>
          <p className="max-w-2xl text-xs leading-relaxed text-slate-500">Change the assumptions and see how the economics respond. These are founder-controlled scenarios, not forecasts or verified quotations.</p>
          {!hasModelledDrivers && <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">The report did not provide complete structured revenue drivers. Enter the venture's own volume, revenue, margin and operating-period assumptions; no generic baseline has been inserted.</p>}
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900" role="group" aria-label="Revenue scenario">
          {(["conservative", "base", "optimistic"] as const).map((value) => (
            <button key={value} onClick={() => setScenario(value)} className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${scenario === value ? "bg-white text-emerald-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}>{value}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-5 rounded-xl border bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/70">
          <RangeControl label={volumeLabel} value={volume} min={0} max={volumeMax} step={Math.max(1, Math.ceil(volumeMax / 100))} onChange={setVolume} />
          <RangeControl label={revenueLabel} value={revenuePerUnit} min={0} max={revenueMax} step={Math.max(1, Math.ceil(revenueMax / 100))} onChange={setRevenuePerUnit} suffix={` ${currency}`} />
          <RangeControl label="Gross margin" value={grossMargin} min={0} max={100} suffix="%" onChange={setGrossMargin} />
          <RangeControl label={periodLabel} value={periodsPerMonth} min={0} max={31} onChange={setPeriodsPerMonth} />
          {(revenueModel?.assumptions?.length ?? 0) > 0 && <div className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900 dark:text-slate-300"><strong>Model assumptions:</strong><ul className="mt-1 list-disc space-y-1 pl-4">{revenueModel?.assumptions?.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          <label className="block space-y-1.5 text-sm"><span className="font-medium">Monthly fixed operating costs ({currency})</span><input type="number" min={0} value={monthlyFixedCosts} onChange={(event) => setMonthlyFixedCosts(Math.max(0, Number(event.target.value) || 0))} className="w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900" /></label>
          <label className="block space-y-1.5 text-sm"><span className="font-medium">Initial investment ({currency})</span><input type="number" min={0} value={initialInvestment} onChange={(event) => setInitialInvestment(Math.max(0, Number(event.target.value) || 0))} className="w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900" /></label>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-950 p-4 text-white dark:bg-slate-900">
              <p className="mb-1 text-xs text-slate-300">Scenario monthly revenue</p>
              <p className="text-2xl font-bold tabular-nums">{formatMoney(calculations.monthlyRevenue, currency)}</p>
              <p className="mt-1 text-[11px] text-slate-400">{calculations.effectiveVolume.toFixed(0)} × {revenuePerUnit.toLocaleString()} × {periodsPerMonth} periods</p>
            </div>
            <div className={`rounded-xl p-4 text-white ${calculations.operatingSurplus >= 0 ? "bg-emerald-700" : "bg-rose-700"}`}>
              <p className="mb-1 text-xs text-white/75">Monthly operating surplus</p>
              <p className="text-2xl font-bold tabular-nums">{formatMoney(calculations.operatingSurplus, currency)}</p>
              <p className="mt-1 text-[11px] text-white/75">Gross profit less entered fixed costs</p>
            </div>
          </div>
          <AgentBarChart title="Monthly financial picture" description="The values below are calculated from the sliders and planning assumptions above. They are scenarios, not actual accounting results." color={calculations.operatingSurplus >= 0 ? "#059669" : "#e11d48"} valueFormatter={(value) => formatMoney(value, currency)} data={[
            { label: "Revenue", value: calculations.monthlyRevenue },
            { label: "Gross profit", value: calculations.grossProfit },
            { label: "Fixed costs", value: monthlyFixedCosts },
            { label: "Operating surplus", value: Math.abs(calculations.operatingSurplus) },
          ]} />
          <div className="rounded-xl border bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Activity className="h-4 w-4 text-emerald-600" /> What the assumptions imply</div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Monthly gross profit</span><strong>{formatMoney(calculations.grossProfit, currency)}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Break-even monthly sales</span><strong>{grossMargin > 0 && monthlyFixedCosts > 0 ? formatMoney(calculations.breakEvenRevenue, currency) : "Enter costs and margin"}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Break-even {volumeLabel.toLowerCase()}</span><strong>{calculations.breakEvenVolume.toFixed(1)}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Simple investment payback</span><strong>{calculations.paybackMonths === null ? "Not reached in this scenario" : `${calculations.paybackMonths.toFixed(1)} months`}</strong></div>
            </div>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/20">
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-200"><TrendingUp className="h-4 w-4" /> Sensitivity reminder</div>
            <p className="text-xs leading-relaxed text-blue-950 dark:text-blue-100">A small change in customer volume, gross margin or fixed rent can materially change the result. This simplified model excludes taxes, financing costs, depreciation, owner salary and working-capital timing unless you include them in the inputs.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
