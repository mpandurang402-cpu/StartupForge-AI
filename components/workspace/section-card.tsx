import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface SectionCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}

export function SectionCard({ title, description, icon: Icon, children }: SectionCardProps) {
  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-[0_10px_30px_-26px_rgba(11,26,21,0.5)] transition-all duration-300 hover:border-primary/30 hover:shadow-[0_24px_52px_-34px_rgba(4,120,87,0.5)]">
      <CardHeader className="relative border-b border-border/70 bg-gradient-to-r from-accent/40 to-transparent px-5 py-4 sm:px-6">
        <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-gradient-to-b from-emerald-500 to-teal-400 transition-transform duration-300 group-hover:scale-y-100" />
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground ring-1 ring-primary/15 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
              <Icon className="h-[18px] w-[18px]" />
            </div>
          )}
          <div className="min-w-0">
            <CardTitle className="text-base font-semibold tracking-tight">{title}</CardTitle>
            {description && <CardDescription className="mt-1 text-xs leading-5">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-5 sm:px-6">{children}</CardContent>
    </Card>
  );
}
