"use client";

import { useEffect, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";

type Metric = { key: string; value: number | null; suffix?: string; label: string; detail: string };

export function MetricsSection() {
  // null = still loading, -1 = unavailable (tile hidden rather than showing a made-up number)
  const [blueprints, setBlueprints] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setBlueprints(typeof data?.blueprints === "number" ? data.blueprints : -1);
      })
      .catch(() => !cancelled && setBlueprints(-1));
    return () => {
      cancelled = true;
    };
  }, []);

  const metrics: Metric[] = [
    {
      key: "blueprints",
      value: blueprints,
      label: "Blueprints generated",
      detail: "Counted from completed projects. It grows every time a founder finishes one.",
    },
    { key: "roles", value: 4, label: "Core AI specialists", detail: "Market, experience, business and reality check on every venture. Architecture and engineering join for software products." },
    { key: "sections", value: 8, label: "Workspace sections", detail: "On every project, from market intelligence to the investor brief. Software ventures get three more." },
  ].filter((m) => m.key !== "blueprints" || m.value !== -1) as Metric[];

  return (
    <section id="studio" className="relative py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <Reveal className="mb-14 lg:mb-20 max-w-3xl">
          <h2 className="text-4xl lg:text-6xl font-display tracking-tight">
            Built for founders who
            <br />
            <span className="text-muted-foreground">want proof, not pitch decks.</span>
          </h2>
        </Reveal>

        <div className={`grid grid-cols-1 gap-4 ${metrics.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {metrics.map((metric, index) => (
            <Reveal
              key={metric.key}
              index={index}
              className="group relative overflow-hidden rounded-3xl border bg-card p-8 lg:p-10 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_28px_60px_-36px_rgba(4,120,87,0.55)]"
            >
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-60" />
              <div className="relative">
                {metric.value === null ? (
                  <div role="status" aria-label="Loading blueprint count" className="shimmer h-16 w-40 rounded-xl lg:h-20" />
                ) : (
                  <p className="font-display text-6xl lg:text-8xl tracking-tight tabular-nums">
                    <CountUp value={metric.value} duration={1400} />
                    {metric.suffix}
                  </p>
                )}
                <p className="mt-5 text-lg font-medium">{metric.label}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{metric.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
