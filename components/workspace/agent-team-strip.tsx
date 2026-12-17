import { BrainCircuit, Compass, Lightbulb, Rocket, ShieldCheck, Code2, Boxes } from "lucide-react";

type AgentTeamStripProps = { requiresTechnicalPlanning: boolean };

const coreAgents = [
  { title: "Market Scout", role: "Finds the customer, category gap, competitors and first routes to market.", icon: Compass },
  { title: "Experience Strategist", role: "Shapes the offer, customer journey, signature experience and repeat-purchase loop.", icon: Lightbulb },
  { title: "Business Designer", role: "Builds the commercial model, cost structure, location and launch playbook.", icon: BrainCircuit },
  { title: "Venture Reality Check", role: "Challenges assumptions, scores evidence and sets the next proof milestone.", icon: ShieldCheck },
];

const technicalAgents = [
  { title: "Solutions Architect", role: "Designs the software stack, data flows, security and system boundaries.", icon: Boxes },
  { title: "Engineering Lead", role: "Turns the approved architecture into build tasks, sprints and acceptance checks.", icon: Code2 },
];

export function AgentTeamStrip({ requiresTechnicalPlanning }: AgentTeamStripProps) {
  const agents = requiresTechnicalPlanning ? [...coreAgents, ...technicalAgents] : coreAgents;
  return (
    <section className="rounded-2xl border bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600">Your AI venture team</p>
          <h2 className="mt-1 text-lg font-bold">Specialists, not one generic report writer.</h2>
        </div>
        <p className="text-xs text-slate-500">{requiresTechnicalPlanning ? "6 specialist roles" : "4 business-focused roles"}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map((agent) => {
          const Icon = agent.icon;
          return (
            <div key={agent.title} className="group rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-900 dark:hover:bg-emerald-950/30">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300"><Icon className="h-4 w-4" /></div>
              <p className="text-sm font-semibold">{agent.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{agent.role}</p>
            </div>
          );
        })}
      </div>
      {!requiresTechnicalPlanning && <p className="mt-3 text-xs text-slate-500">Technical architecture and code planning are intentionally left out because the core offer is not a software product.</p>}
    </section>
  );
}
