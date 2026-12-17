import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function StatsCard({ title, value, icon: Icon, trend }: StatsCardProps) {
  return (
    <Card className="group relative gap-0 overflow-hidden py-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-26px_rgba(4,120,87,0.45)]">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
            <Icon className="h-[18px] w-[18px]" />
          </div>
        </div>
        <p className="mt-4 font-display text-[2.6rem] leading-none tracking-tight tabular-nums">
          <CountUp value={value} />
        </p>
        {trend ? (
          <p className={`mt-3 text-xs font-medium ${trend.isPositive ? "text-emerald-700" : "text-red-600"}`}>
            {trend.isPositive ? "↑" : "↓"} {trend.value}
          </p>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground/70">&nbsp;</p>
        )}
      </CardContent>
    </Card>
  );
}
