"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Datum = { label: string; value: number; [key: string]: string | number };

const chartPalette = ["#059669", "#0ea5e9", "#8b5cf6", "#f59e0b", "#f43f5e", "#14b8a6", "#6366f1"];

function ChartShell({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function AgentBarChart({
  title,
  description,
  data,
  color = chartPalette[0],
  valueFormatter,
}: {
  title: string;
  description?: string;
  data: Datum[];
  color?: string;
  valueFormatter?: (value: number) => string;
}) {
  const safeData = data.filter((item) => Number.isFinite(item.value) && item.value >= 0);
  if (!safeData.length || safeData.every((item) => item.value === 0)) return null;
  const height = Math.max(176, safeData.length * 38 + 42);

  return (
    <ChartShell title={title} description={description}>
      <div className="h-[220px] w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={safeData} layout="vertical" margin={{ top: 4, right: 18, left: 8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#cbd5e1" opacity={0.55} />
            <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => valueFormatter ? valueFormatter(Number(value)) : String(value)} />
            <YAxis type="category" dataKey="label" width={112} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(value) => valueFormatter ? valueFormatter(Number(value)) : value} contentStyle={{ borderRadius: 12, border: "1px solid #cbd5e1", fontSize: 12 }} />
            <Bar dataKey="value" fill={color} radius={[0, 7, 7, 0]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}

export function AgentDonutChart({
  title,
  description,
  data,
  valueFormatter,
}: {
  title: string;
  description?: string;
  data: Datum[];
  valueFormatter?: (value: number) => string;
}) {
  const safeData = data.filter((item) => Number.isFinite(item.value) && item.value > 0);
  if (!safeData.length) return null;

  return (
    <ChartShell title={title} description={description}>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={safeData} dataKey="value" nameKey="label" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="none">
              {safeData.map((entry, index) => <Cell key={`${entry.label}-${index}`} fill={chartPalette[index % chartPalette.length]} />)}
            </Pie>
            <Tooltip formatter={(value) => valueFormatter ? valueFormatter(Number(value)) : value} contentStyle={{ borderRadius: 12, border: "1px solid #cbd5e1", fontSize: 12 }} />
            <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}

export function AgentRadarChart({
  title,
  description,
  data,
  max = 10,
}: {
  title: string;
  description?: string;
  data: Datum[];
  max?: number;
}) {
  const safeData = data.filter((item) => Number.isFinite(item.value));
  if (!safeData.length) return null;

  return (
    <ChartShell title={title} description={description}>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={safeData} outerRadius="72%">
            <PolarGrid stroke="#94a3b8" opacity={0.45} />
            <PolarAngleAxis dataKey="label" tick={{ fontSize: 10, fill: "#64748b" }} />
            <PolarRadiusAxis angle={30} domain={[0, max]} tick={{ fontSize: 9, fill: "#94a3b8" }} />
            <Radar dataKey="value" stroke="#059669" fill="#10b981" fillOpacity={0.28} strokeWidth={2} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #cbd5e1", fontSize: 12 }} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}

export function AgentMetricGrid({
  items,
  columns = 4,
}: {
  items: Array<{ label: string; value: string | number; detail?: string }>;
  columns?: 2 | 3 | 4;
}) {
  const gridClass = columns === 2 ? "sm:grid-cols-2" : columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4";
  const visibleItems = items.filter((item) => item.value !== undefined && item.value !== null && item.value !== "");
  if (!visibleItems.length) return null;

  return (
    <div className={`grid gap-3 ${gridClass}`}>
      {visibleItems.map((item, index) => (
        <div key={`${item.label}-${index}`} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-800">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{item.label}</p>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{item.value}</p>
          {item.detail && <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.detail}</p>}
          <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> From generated report
          </div>
        </div>
      ))}
    </div>
  );
}

export function AgentMilestoneTimeline({
  items,
  title,
  description,
}: {
  items: Array<{ label: string; title: string; detail?: string; signal?: string }>;
  title: string;
  description?: string;
}) {
  const visibleItems = items.filter((item) => item.title || item.detail);
  if (!visibleItems.length) return null;

  return (
    <ChartShell title={title} description={description}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visibleItems.map((item, index) => (
          <div key={`${item.label}-${index}`} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-[10px] font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">{item.label}</span>
            </div>
            <h4 className="text-sm font-bold leading-6 text-slate-900 dark:text-white">{item.title}</h4>
            {item.detail && <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">{item.detail}</p>}
            {item.signal && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] leading-5 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><strong>Proof signal:</strong> {item.signal}</p>}
          </div>
        ))}
      </div>
    </ChartShell>
  );
}

export function AgentScoreGauge({
  value,
  label = "Overall score",
  detail,
}: {
  value: number;
  label?: string;
  detail?: string;
}) {
  const safeValue = Math.max(0, Math.min(10, Number.isFinite(value) ? value : 0));
  const progress = safeValue / 10;
  const radius = 43;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90" role="img" aria-label={`${label}: ${safeValue.toFixed(1)} out of 10`}>
          <circle cx="56" cy="56" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="text-slate-100 dark:text-slate-800" />
          <circle cx="56" cy="56" r={radius} fill="none" stroke="url(#scoreGaugeGradient)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${circumference * progress} ${circumference}`} className="transition-all duration-700" />
          <defs><linearGradient id="scoreGaugeGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#0d9488"/><stop offset="100%" stopColor="#22c55e"/></linearGradient></defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black leading-none text-slate-900 dark:text-white">{Number(safeValue.toFixed(1))}</span>
          <span className="mt-1 text-[9px] font-bold uppercase tracking-widest text-slate-400">/ 10</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900 dark:text-white">{label}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">{detail || "A normalized founder rating on a ten-point scale."}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-400 transition-all duration-700" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
