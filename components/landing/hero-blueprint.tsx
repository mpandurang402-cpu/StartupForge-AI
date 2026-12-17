"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

// Illustrative sample only: shows what a run produces. Not real user data.
const stages = [
  { name: "Discover", result: "Customers, competitors and market gaps mapped" },
  { name: "Shape", result: "Offer, user journey and MVP feature list drafted" },
  { name: "Validate", result: "Reality-check score with the evidence behind it" },
  { name: "Prepare", result: "Architecture, data design and engineering plan" },
  { name: "Launch", result: "Roadmap and a first-90-days task list" },
];

const STEP_MS = 1500;
const HOLD_MS = 2600;

export function HeroBlueprint() {
  // `active` = index of the stage being forged; stages.length means everything is done.
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setActive(stages.length);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const advance = (next: number) => {
      setActive(next);
      timer = setTimeout(() => advance(next >= stages.length ? 0 : next + 1), next >= stages.length ? HOLD_MS : STEP_MS);
    };
    timer = setTimeout(() => advance(1), STEP_MS);
    return () => clearTimeout(timer);
  }, []);

  const done = active >= stages.length;

  return (
    <figure
      className="forge-rise relative w-full max-w-[520px] justify-self-end"
      style={{ ["--i" as string]: 4 }}
      aria-label="Illustrative example of a StartupForge run moving through five stages"
    >
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-emerald-300/30 via-transparent to-amber-200/30 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-forge text-forge-foreground shadow-[0_40px_80px_-40px_rgba(6,40,30,0.8)]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            <p className="text-sm font-medium">Neighbourhood tool-sharing app</p>
            <p className="text-xs text-forge-foreground/55">Sample project, illustrative output</p>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-500 ${
              done ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" : "border-amber-400/40 bg-amber-400/10 text-amber-300"
            }`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${done ? "bg-emerald-400" : "bg-ember ember-pulse"}`} />
            {done ? "Blueprint ready" : "Forging"}
          </span>
        </div>

        <ol className="divide-y divide-white/[0.07]">
          {stages.map((stage, i) => {
            const complete = i < active;
            const current = i === active && !done;
            return (
              <li
                key={stage.name}
                aria-current={current ? "step" : undefined}
                className={`flex items-start gap-4 px-5 py-4 transition-colors duration-500 ${current ? "bg-white/[0.04]" : ""}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-500 ${
                    complete
                      ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                      : current
                      ? "border-amber-400/60 bg-amber-400/15 text-amber-300"
                      : "border-white/15 text-forge-foreground/40"
                  }`}
                >
                  {complete ? <Check className="h-3.5 w-3.5" /> : current && !reduced ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : i + 1}
                </span>
                <div className="min-w-0">
                  <p className={`text-sm font-medium transition-colors duration-500 ${complete || current ? "text-forge-foreground" : "text-forge-foreground/45"}`}>
                    {stage.name}
                  </p>
                  <p
                    className={`text-[13px] leading-snug transition-all duration-500 ${
                      complete ? "mt-0.5 max-h-10 text-forge-foreground/65 opacity-100" : "max-h-0 overflow-hidden opacity-0"
                    }`}
                  >
                    {stage.result}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="border-t border-white/10 px-5 py-3.5">
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${done ? "bg-emerald-400" : "bg-ember"}`}
              style={{ width: `${(Math.min(active, stages.length) / stages.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </figure>
  );
}
