import { Button } from "@/components/ui/button";
import { Sparkles, Search, ShieldCheck, Boxes, ArrowDown } from "lucide-react";

interface EmptyStateProps {
  onCreateProject: () => void;
}

// What the first project produces, in the order it is produced.
const outputs = [
  { icon: Search, title: "Market research", body: "Customers, competitors and gaps." },
  { icon: ShieldCheck, title: "Reality check", body: "A scored view of how strong the idea is." },
  { icon: Boxes, title: "Blueprint", body: "Requirements, architecture and a roadmap." },
];

export function EmptyState({ onCreateProject }: EmptyStateProps) {
  return (
    <div className="forge-rise relative overflow-hidden rounded-3xl border bg-card px-6 py-14 text-center sm:px-12 sm:py-20" style={{ ["--i" as string]: 3 }}>
      <div aria-hidden="true" className="forge-grid pointer-events-none absolute inset-0 text-foreground [mask-image:radial-gradient(ellipse_60%_70%_at_50%_0%,#000_20%,transparent_75%)]" />
      <div aria-hidden="true" className="float-slow pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl" />

      <div className="relative">
        <h2 className="font-display text-4xl sm:text-5xl tracking-tight">Start your first project</h2>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted-foreground">
          Describe your idea in a few sentences. The AI team researches it, scores it and drafts everything you need to start building.
        </p>

        <Button
          onClick={onCreateProject}
          size="lg"
          className="press mt-8 h-12 rounded-full bg-primary px-8 text-base text-primary-foreground shadow-[0_10px_24px_-10px_rgba(4,120,87,0.8)] hover:bg-primary/90"
        >
          <Sparkles className="mr-2 h-5 w-5" />
          Create your first project
        </Button>

        <ol className="mx-auto mt-14 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
          {outputs.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="relative rounded-2xl border bg-background/70 p-4 sm:p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-[18px] w-[18px]" />
              </div>
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              {i < outputs.length - 1 && (
                <ArrowDown aria-hidden="true" className="absolute -bottom-3.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-card text-muted-foreground sm:hidden" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
