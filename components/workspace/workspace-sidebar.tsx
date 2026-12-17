"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { getProject } from "@/services/project.service";
import { BrandMark } from "@/components/brand/brand-mark";
import { classifyBusiness } from "@/src/lib/workflow/selection";
import {
  LayoutDashboard, Search, CheckCircle2, FileText, Boxes, Database, Map,
  Code2, MessageSquare, ClipboardList, FileDown, Sparkles, Compass,
} from "lucide-react";

interface WorkspaceSidebarProps { projectId: string }

type NavItem = { href: string; label: string; icon: any; group: string; technicalOnly?: boolean };

const navItems: NavItem[] = [
  { href: "", label: "Venture overview", icon: LayoutDashboard, group: "Understand" },
  { href: "/research", label: "Market intelligence", icon: Search, group: "Understand" },
  { href: "/validation", label: "Reality check", icon: CheckCircle2, group: "Understand" },
  { href: "/prd", label: "Product & experience", icon: FileText, group: "Understand" },
  { href: "/architecture", label: "Solution architecture", icon: Boxes, group: "Design & build", technicalOnly: true },
  { href: "/database", label: "Data design", icon: Database, group: "Design & build", technicalOnly: true },
  { href: "/code-plan", label: "Engineering plan", icon: Code2, group: "Design & build", technicalOnly: true },
  { href: "/roadmap", label: "Launch roadmap", icon: Map, group: "Execute" },
  { href: "/command-center", label: "Founder command centre", icon: ClipboardList, group: "Execute" },
  { href: "/chat", label: "AI co-founder", icon: MessageSquare, group: "Execute" },
  { href: "/investor-brief", label: "Investor brief", icon: FileDown, group: "Execute" },
];

export function WorkspaceSidebar({ projectId }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [requiresTechnicalPlanning, setRequiresTechnicalPlanning] = useState(false);
  const basePath = `/dashboard/projects/${projectId}`;

  useEffect(() => {
    let cancelled = false;
    const loadBusinessType = async () => {
      if (!user || !projectId) return;
      try {
        const project = await getProject(projectId, user.uid);
        if (!cancelled && project) {
          const classification = classifyBusiness({ idea: project.idea, industry: project.industry, businessModel: project.businessModel });
          setRequiresTechnicalPlanning(classification.requiresTechnicalPlanning);
        }
      } catch (error) {
        console.warn("Unable to classify workspace navigation:", error);
      }
    };
    loadBusinessType();
    return () => { cancelled = true; };
  }, [projectId, user]);

  const visibleItems = navItems.filter((item) => !item.technicalOnly || requiresTechnicalPlanning);
  const groups = ["Understand", "Design & build", "Execute"];

  return (
    <aside className="sticky top-16 z-20 h-[calc(100vh-4rem)] w-16 shrink-0 overflow-y-auto border-r border-border/70 bg-card/80 backdrop-blur-xl sm:w-64">
      <div className="border-b border-border/70 px-2 py-4 sm:px-4">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <BrandMark />
          <div className="hidden min-w-0 sm:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Startup Forge</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-foreground">Founder workspace</p>
          </div>
        </div>
        <div className="mt-3 hidden items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-2 text-[10px] font-semibold text-slate-500 dark:bg-slate-900 sm:flex"><Compass className="h-3 w-3" /> PLAN <span className="text-slate-300">/</span> BUILD <span className="text-slate-300">/</span> LAUNCH</div>
      </div>

      <nav aria-label="Project sections" className="space-y-4 px-2 py-4 sm:px-3">
        {groups.map((group) => {
          const groupItems = visibleItems.filter((item) => item.group === group);
          if (!groupItems.length) return null;
          return (
            <div key={group}>
              <p className="mb-2 hidden px-2 text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 sm:block">{group}</p>
              <div className="space-y-1">
                {groupItems.map((item) => {
                  const href = `${basePath}${item.href}`;
                  const isActive = pathname === href;
                  return (
                    <Link key={item.href} href={href} title={item.label} aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center justify-center gap-3 rounded-xl px-2 py-3 text-sm font-medium transition-all duration-200 sm:justify-start sm:px-3",
                        isActive
                          ? "bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/20"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground hover:translate-x-0.5"
                      )}>
                      {isActive && <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-primary" />}
                      <item.icon className={cn("h-[17px] w-[17px] shrink-0 transition-transform group-hover:scale-110", isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200")} />
                      <span className="hidden truncate sm:inline">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="mx-2 mb-4 mt-2 hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-accent to-card p-3.5 sm:mx-3 sm:block">
        <p className="flex items-center gap-1.5 text-xs font-bold text-accent-foreground"><Sparkles className="h-3.5 w-3.5" /> Founder’s next move</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-accent-foreground/75">Use the blueprint to test one important assumption before spending heavily.</p>
      </div>
    </aside>
  );
}
