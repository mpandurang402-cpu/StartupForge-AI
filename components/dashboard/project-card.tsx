import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";
import { scoreOutOfTen, scorePercent } from "@/src/lib/utils/score";

interface ProjectCardProps {
  id: string;
  name: string;
  description: string;
  status: "active" | "draft" | "completed";
  lastUpdated: string;
  startupScore: number;
}

// Colour carries meaning: ember = being forged, emerald = finished, muted = not started.
const statusConfig = {
  active: { label: "Active", className: "border-amber-300/60 bg-amber-50 text-amber-800", dot: "bg-ember ember-pulse" },
  draft: { label: "Draft", className: "border-border bg-secondary text-muted-foreground", dot: "bg-muted-foreground/50" },
  completed: { label: "Completed", className: "border-emerald-300/60 bg-emerald-50 text-emerald-800", dot: "bg-emerald-600" },
};

export function ProjectCard({ id, name, description, status, lastUpdated, startupScore }: ProjectCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <Card className="group relative gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_50px_-30px_rgba(4,120,87,0.5)] focus-within:border-primary/40">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight line-clamp-2 transition-colors group-hover:text-primary">
            {name}
          </h3>
          <Badge variant="outline" className={`shrink-0 gap-1.5 rounded-full px-2.5 py-1 ${statusInfo.className}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
            {statusInfo.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {description}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Startup score</span>
            <span className="font-display text-xl tabular-nums text-foreground">
              {scoreOutOfTen(startupScore)}<span className="text-sm text-muted-foreground">/10</span>
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-label="Startup score"
            aria-valuemin={0}
            aria-valuemax={10}
            aria-valuenow={Number(scoreOutOfTen(startupScore))}
          >
            <div
              className="bar-grow h-full rounded-full bg-gradient-to-r from-emerald-700 to-teal-400"
              style={{ width: `${scorePercent(startupScore)}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          <span>Updated {lastUpdated}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="group/btn w-full" variant="secondary">
          <Link href={`/dashboard/projects/${id}`} aria-label={`Open project ${name}`} className="after:absolute after:inset-0 after:content-['']">
            Open project
            <ArrowRight className="ml-1 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
