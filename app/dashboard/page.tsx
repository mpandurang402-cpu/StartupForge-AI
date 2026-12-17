"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, FolderKanban, FileText, MessageSquare, TrendingUp, Loader2, Search, SlidersHorizontal } from "lucide-react";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ProjectCard } from "@/components/dashboard/project-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { CreateProjectModal } from "@/components/dashboard/create-project-modal";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getUserProjects } from "@/services/project.service";
import { Project } from "@/types/project";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { scoreRating } from "@/src/lib/utils/score";

export default function DashboardPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "draft">("all");
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const userProjects = await getUserProjects(user.uid);
      setProjects(userProjects);
    } catch (error) {
      console.error("Error loading projects:", error);
      toast.error("Failed to load projects");
    } finally {
      setIsLoading(false);
    }
  };

  const showEmptyState = !isLoading && projects.length === 0;
  const filteredProjects = projects.filter((project) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = !query || [project.title, project.idea, project.industry, project.targetAudience].some((value) => String(value || "").toLowerCase().includes(query));
    const normalizedStatus = project.status === "completed" ? "completed" : project.status === "generating" ? "active" : "draft";
    return matchesSearch && (statusFilter === "all" || normalizedStatus === statusFilter);
  });

  // Calculate stats
  const totalProjects = projects.length;
  const reportsGenerated = projects.filter(p => p.status === 'completed').length;
  const activeConversations = projects.filter(p => p.status !== 'draft').length;
  const averageScore = projects.length > 0
    ? (projects.reduce((sum, p) => sum + scoreRating(p.startupScore), 0) / projects.length).toFixed(1)
    : "0.0";

  return (
    <ProtectedRoute>
      <div className="relative min-h-screen bg-background">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_100%_at_50%_0%,rgba(16,159,110,0.10),transparent_70%)]" />
        <DashboardNavbar />
        
        <main className="relative max-w-7xl mx-auto px-4 py-8 sm:px-6 sm:py-10 space-y-10">
          {/* Header */}
          <div className="forge-rise flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
            <div>
              <h1 className="font-display text-5xl sm:text-6xl tracking-tight leading-[1.02] mb-3">Your startup workspace</h1>
              <p className="text-muted-foreground text-lg max-w-xl">
                Manage and build your startup ideas with AI.
              </p>
            </div>
            <Button
              size="lg"
              onClick={() => setIsCreateModalOpen(true)}
              className="press h-12 rounded-full bg-primary px-7 text-base text-primary-foreground shadow-[0_10px_24px_-10px_rgba(4,120,87,0.8)] hover:bg-primary/90 hover:shadow-[0_14px_30px_-10px_rgba(4,120,87,0.9)]"
            >
              <Plus className="mr-2 h-5 w-5" />
              New project
            </Button>
          </div>

          {/* Stats Section */}
          <div className="forge-rise grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5" style={{ ["--i" as string]: 2 }}>
            <StatsCard
              title="Total Projects"
              value={totalProjects}
              icon={FolderKanban}
              trend={totalProjects > 0 ? { value: "Projects created", isPositive: true } : undefined}
            />
            <StatsCard
              title="Reports Generated"
              value={reportsGenerated}
              icon={FileText}
              trend={reportsGenerated > 0 ? { value: "Completed reports", isPositive: true } : undefined}
            />
            <StatsCard
              title="Active Conversations"
              value={activeConversations}
              icon={MessageSquare}
            />
            <StatsCard
              title="Average founder score"
              value={`${averageScore}/10`}
              icon={TrendingUp}
              trend={Number(averageScore) > 0 ? { value: "Average score", isPositive: true } : undefined}
            />
          </div>

          {/* Projects Grid or Empty State */}
          {isLoading ? (
            <div role="status" aria-live="polite" aria-label="Loading your projects" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-xl border bg-card p-6 space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="shimmer h-7 w-2/3 rounded-md" />
                    <div className="shimmer h-6 w-20 rounded-full" />
                  </div>
                  <div className="space-y-2">
                    <div className="shimmer h-3.5 w-full rounded" />
                    <div className="shimmer h-3.5 w-4/5 rounded" />
                  </div>
                  <div className="shimmer h-1.5 w-full rounded-full" />
                  <div className="shimmer h-9 w-full rounded-md" />
                </div>
              ))}
              <span className="sr-only">Loading your projects...</span>
            </div>
          ) : showEmptyState ? (
            <EmptyState onCreateProject={() => setIsCreateModalOpen(true)} />
          ) : (
            <div className="forge-rise space-y-6" style={{ ["--i" as string]: 3 }}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="font-display text-3xl tracking-tight">Your projects</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Find an idea, pick up where you left off, and keep building.</p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-2xl">
                  <div className="relative flex-1">
                    <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input aria-label="Search projects" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search projects, industries or customers..." className="h-11 rounded-full bg-card pl-10" />
                  </div>
                  <div role="group" aria-label="Filter projects by status" className="flex flex-wrap items-center gap-1 rounded-full border bg-card p-1">
                    <SlidersHorizontal aria-hidden="true" className="mx-2 h-4 w-4 text-muted-foreground" />
                    {(["all", "active", "completed", "draft"] as const).map((filter) => (
                      <button key={filter} type="button" onClick={() => setStatusFilter(filter)} aria-pressed={statusFilter === filter} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all duration-200 ${statusFilter === filter ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                        {filter === "all" ? "All" : filter}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-10 text-center">
                  <Search className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-3 font-semibold">No matching projects</p>
                  <p className="mt-1 text-sm text-slate-500">Try another search or change the status filter.</p>
                  <Button variant="ghost" className="mt-3" onClick={() => { setSearchTerm(""); setStatusFilter("all"); }}>Clear filters</Button>
                </div>
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <ProjectCard 
                    key={project.projectId} 
                    id={project.projectId}
                    name={project.title}
                    description={project.idea}
                    status={project.status === 'completed' ? 'completed' : project.status === 'generating' ? 'active' : 'draft'}
                    lastUpdated={new Date(project.updatedAt).toLocaleDateString()}
                    startupScore={project.startupScore}
                  />
                ))}
              </div>
              )}
            </div>
          )}
        </main>

        <CreateProjectModal 
          open={isCreateModalOpen} 
          onOpenChange={setIsCreateModalOpen}
          onProjectCreated={loadProjects}
        />
      </div>
    </ProtectedRoute>
  );
}
