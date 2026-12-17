"use client";

import { useMemo, useState } from "react";
import { MapPinned, Plus, Trophy, Trash2 } from "lucide-react";
import { AgentBarChart } from "@/components/workspace/agent-visualizations";

type LocationOption = {
  id: string;
  name: string;
  monthlyRent: number | null;
  footfall: number;
  customerFit: number;
  accessibility: number;
  competition: number;
};

function scoreLocation(location: LocationOption, rentMin: number, rentMax: number) {
  const rentScore = location.monthlyRent === null || location.monthlyRent <= 0
    ? 5
    : rentMax === rentMin
      ? 7.5
      : 10 - ((location.monthlyRent - rentMin) / (rentMax - rentMin)) * 5;
  const competitionOpportunity = 11 - location.competition;
  return Math.round((rentScore * 0.2 + location.footfall * 0.25 + location.customerFit * 0.25 + location.accessibility * 0.15 + competitionOpportunity * 0.15) * 10) / 10;
}

export function LocationIntelligencePanel({ city = "", currency = "INR", suggestedAreas = [] }: { city?: string; currency?: string; suggestedAreas?: string[] }) {
  const initial = (suggestedAreas.length ? suggestedAreas : ["Location A", "Location B", "Location C"]).slice(0, 3);
  const [locations, setLocations] = useState<LocationOption[]>(initial.map((name, index) => ({ id: `loc-${index}`, name, monthlyRent: null, footfall: 5, customerFit: 5, accessibility: 5, competition: 5 })));

  const rentBounds = useMemo(() => {
    const rents = locations.map((item) => item.monthlyRent ?? 0).filter((value) => value > 0);
    return { min: rents.length ? Math.min(...rents) : 0, max: rents.length ? Math.max(...rents) : 0 };
  }, [locations]);

  const ranked = useMemo(() => locations.map((location) => ({ ...location, score: scoreLocation(location, rentBounds.min, rentBounds.max) })).sort((a, b) => b.score - a.score), [locations, rentBounds]);

  const update = (id: string, key: keyof LocationOption, value: string | number | null) => {
    setLocations((current) => current.map((item) => item.id === id ? { ...item, [key]: value } : item));
  };

  const addLocation = () => setLocations((current) => current.length >= 6 ? current : [...current, { id: `loc-${Date.now()}`, name: `Location ${current.length + 1}`, monthlyRent: null, footfall: 5, customerFit: 5, accessibility: 5, competition: 5 }]);

  return (
    <div className="rounded-2xl border p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold"><MapPinned className="h-4 w-4 text-emerald-600" /> Location intelligence comparison</div>
          <p className="text-xs text-slate-500">Compare candidate areas in {city || "your target city"} using your own field research or verified quotes. Blank rent fields remain unknown, not free.</p>
        </div>
        <button onClick={addLocation} disabled={locations.length >= 6} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 dark:hover:bg-slate-900"><Plus className="h-3.5 w-3.5" /> Add location</button>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        {locations.map((location) => {
          const rankedItem = ranked.find((item) => item.id === location.id);
          return (
            <div key={location.id} className="rounded-xl border bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="mb-3 flex items-center gap-2">
                <input value={location.name} onChange={(event) => update(location.id, "name", event.target.value)} aria-label="Location name" className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950" />
                {rankedItem && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{rankedItem.score}/10</span>}
                <button onClick={() => setLocations((current) => current.filter((item) => item.id !== location.id))} aria-label={`Remove ${location.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"><Trash2 className="h-4 w-4" /></button>
              </div>
              <label className="mb-3 block space-y-1 text-xs"><span className="font-medium text-slate-600 dark:text-slate-300">Monthly rent quote ({currency})</span><input type="number" min={0} value={location.monthlyRent ?? ""} placeholder="Enter verified quote" onChange={(event) => update(location.id, "monthlyRent", event.target.value.trim() ? Math.max(0, Number(event.target.value) || 0) : null)} className="w-full rounded-lg border bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" /></label>
              <div className="grid grid-cols-2 gap-3">
                {([ ["Footfall potential", "footfall"], ["Target-customer fit", "customerFit"], ["Accessibility", "accessibility"], ["Competitor intensity", "competition"] ] as const).map(([label, key]) => (
                  <label key={key} className="space-y-1 text-xs"><span className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300"><span>{label}</span><strong>{location[key]}/10</strong></span><input type="range" min={1} max={10} value={location[key]} onChange={(event) => update(location.id, key, Number(event.target.value))} className="w-full accent-emerald-600" /></label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {ranked.length > 1 && <div className="mt-5"><AgentBarChart title="Candidate location scorecard" description="Composite score from your own rent, footfall, customer-fit, access and competitor-intensity inputs. These are user-entered assumptions, not live location data." color="#0d9488" data={ranked.map((item) => ({ label: item.name, value: item.score }))} /></div>}

      {ranked.length > 0 && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-100"><Trophy className="h-4 w-4" /> Strongest current candidate: {ranked[0].name}</div>
          <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-100/80">This score weights customer fit and footfall most heavily, then rent, accessibility and competitive intensity. Change the inputs after site visits and customer research; the ranking is only as reliable as the assumptions entered.</p>
        </div>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">Neutral 5/10 starting values are placeholders, not AI research. Enter verified rent quotes and adjust footfall, customer fit, accessibility and competitor intensity after field visits. This is not a live property or footfall feed and does not verify availability or demand.</p>
    </div>
  );
}
