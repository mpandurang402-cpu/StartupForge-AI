"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AlertCircle, ExternalLink, Loader2, Search, ShieldCheck, Sparkles } from "lucide-react";
import { AgentBarChart } from "@/components/workspace/agent-visualizations";

function sourceHost(rawUrl: string): string {
  try { return new URL(rawUrl).hostname; } catch { return rawUrl; }
}

type ResearchResult = {
  query: string;
  answer: string;
  researchedAt: string;
  sources: Array<{ title: string; url: string; content: string; relevance: number | null; publishedDate: string | null }>;
};

export function LiveResearchPanel({ projectId, initialQuery, existingResearch }: { projectId: string; initialQuery: string; existingResearch?: ResearchResult | null }) {
  const { user } = useAuth();
  const [query, setQuery] = useState(existingResearch?.query ?? initialQuery);
  const [research, setResearch] = useState<ResearchResult | null>(existingResearch ?? null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runResearch = async () => {
    if (!user || !query.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/research/live", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ projectId, query: query.trim() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Could not run live research.");
      setResearch(payload.research);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live research failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/60 shadow-sm dark:border-cyan-950 dark:from-slate-950 dark:to-cyan-950/10">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cyan-100 p-5 dark:border-cyan-950 sm:p-6">
        <div className="flex gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200"><Search className="h-5 w-5" /></div>
          <div>
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">Live market intelligence</h2><span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200">Web-backed</span></div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">Search for current competitors, prices, regulations and market developments. Review the source links before relying on a finding.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Project-owner verified</div>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void runResearch(); }} placeholder="What should we research?" className="min-w-0 flex-1 rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950" />
          <button onClick={() => void runResearch()} disabled={loading || !query.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cyan-700 dark:hover:bg-cyan-600">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loading ? "Researching..." : "Run live research"}
          </button>
        </div>
        {error && <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><div>{error}</div></div>}
        {research && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-100">
              These findings are saved to this project. Regenerate the founder playbook after your research to let the financial planner, synthesis engine and quality reviewer incorporate this fresh evidence.
            </div>
            <div className="rounded-2xl bg-white p-4 dark:bg-slate-950">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-300"><Sparkles className="h-3.5 w-3.5" /> Research summary</div>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{research.answer || "The search returned source material but no generated summary. Review the links below."}</p>
            </div>
            {research.sources.some((source) => typeof source.relevance === "number") && <AgentBarChart title="Source relevance" description="The retrieval system's relevance scores help prioritise which source snippets to inspect first; they do not establish factual accuracy." color="#0891b2" data={research.sources.filter((source) => typeof source.relevance === "number").slice(0, 8).map((source, index) => ({ label: source.title?.slice(0, 28) || `Source ${index + 1}`, value: Math.max(0, Math.min(100, Number(source.relevance) * 100)) }))} valueFormatter={(value) => `${Math.round(value)}%`} />}
            <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Sources ({research.sources.length})</h3><span className="text-[11px] text-slate-500">Searched {new Date(research.researchedAt).toLocaleString()}</span></div>
            <div className="grid gap-3 md:grid-cols-2">
              {research.sources.map((source, index) => (
                <article key={`${source.url}-${index}`} className="rounded-xl border bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-2 flex items-start justify-between gap-2"><h4 className="text-sm font-semibold leading-snug">{source.title}</h4><a href={source.url} target="_blank" rel="noreferrer" aria-label="Open source" className="shrink-0 rounded-lg p-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-300 dark:hover:bg-cyan-950"><ExternalLink className="h-4 w-4" /></a></div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{source.content}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-400"><span className="truncate">{sourceHost(source.url)}</span>{source.publishedDate && <span>Published: {source.publishedDate}</span>}{source.relevance !== null && <span>Relevance: {(source.relevance * 100).toFixed(0)}%</span>}</div>
                </article>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">Search snippets are not proof of a market claim. Check publication dates, open primary sources and validate local prices, regulations and property information independently.</p>
          </div>
        )}
      </div>
    </section>
  );
}
