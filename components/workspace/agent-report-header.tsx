"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";

const accents = {
  emerald: { glow: "bg-emerald-400/20", badge: "border-emerald-300/20 bg-emerald-300/10 text-emerald-100", icon: "bg-emerald-300/15 text-emerald-200", active: "bg-emerald-300", line: "bg-emerald-300" },
  violet: { glow: "bg-violet-400/20", badge: "border-violet-300/20 bg-violet-300/10 text-violet-100", icon: "bg-violet-300/15 text-violet-200", active: "bg-violet-300", line: "bg-violet-300" },
  amber: { glow: "bg-amber-400/20", badge: "border-amber-300/20 bg-amber-300/10 text-amber-100", icon: "bg-amber-300/15 text-amber-200", active: "bg-amber-300", line: "bg-amber-300" },
  blue: { glow: "bg-sky-400/20", badge: "border-sky-300/20 bg-sky-300/10 text-sky-100", icon: "bg-sky-300/15 text-sky-200", active: "bg-sky-300", line: "bg-sky-300" },
  cyan: { glow: "bg-cyan-400/20", badge: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100", icon: "bg-cyan-300/15 text-cyan-200", active: "bg-cyan-300", line: "bg-cyan-300" },
  indigo: { glow: "bg-indigo-400/20", badge: "border-indigo-300/20 bg-indigo-300/10 text-indigo-100", icon: "bg-indigo-300/15 text-indigo-200", active: "bg-indigo-300", line: "bg-indigo-300" },
} as const;

type Accent = keyof typeof accents;

const phases = ["Discover", "Shape", "Validate", "Prepare", "Launch"];

export function AgentReportHeader({
  projectId,
  eyebrow,
  title,
  description,
  icon: Icon,
  step,
  accent = "emerald",
  insight,
}: {
  projectId: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  step: number;
  accent?: Accent;
  insight?: string;
}) {
  const palette = accents[accent];
  const safeStep = Math.max(1, Math.min(phases.length, step));

  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-800 bg-[#07131d] px-5 py-6 text-white shadow-[0_24px_70px_-36px_rgba(15,118,110,0.55)] sm:px-8 sm:py-8">
      <div aria-hidden="true" className={`pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full blur-3xl ${palette.glow}`} />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 left-[28%] h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${palette.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${palette.active} shadow-[0_0_12px_currentColor]`} />
            {eyebrow}
          </div>
          <Link href={`/dashboard/projects/${projectId}`} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to venture overview
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-white/10 ${palette.icon}`}>
            <Icon className="h-7 w-7" />
          </div>
          <div className="max-w-4xl">
            <h1 className="font-display text-3xl font-normal tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">{description}</p>
            {insight && <p className="mt-4 inline-flex max-w-3xl items-start gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-xs leading-6 text-slate-200"><ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-300" />{insight}</p>}
          </div>
        </div>

        <div className="mt-7 border-t border-white/10 pt-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Venture journey</span>
            <span className="text-[10px] font-semibold text-slate-300">Stage {safeStep} of {phases.length}</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {phases.map((phase, index) => {
              const complete = index < safeStep - 1;
              const active = index === safeStep - 1;
              return (
                <div key={phase} className="min-w-0">
                  <div className={`mb-2 flex h-7 items-center justify-center rounded-lg border text-[10px] font-bold transition ${complete ? "border-emerald-300/30 bg-emerald-300/15 text-emerald-200" : active ? `border-white/25 ${palette.icon} text-white` : "border-white/10 bg-white/[0.03] text-slate-500"}`}>
                    {complete ? <Check className="h-3.5 w-3.5" /> : `0${index + 1}`}
                  </div>
                  <p className={`truncate text-[10px] font-semibold ${active ? "text-white" : complete ? "text-slate-300" : "text-slate-500"}`}>{phase}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full rounded-full transition-all duration-700 ${palette.line}`} style={{ width: `${safeStep / phases.length * 100}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
