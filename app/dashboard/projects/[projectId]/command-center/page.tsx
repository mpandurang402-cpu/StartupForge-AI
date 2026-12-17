"use client";

import Link from "next/link";
import { FormEvent, use, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { getProject, getProjectReport } from "@/services/project.service";
import { addFounderTask, getFounderTasks, seedFounderTasks, updateFounderTask, type FounderTask } from "@/services/founder-tools.service";
import { ArrowRight, CheckCircle2, Circle, ClipboardList, Loader2, MessageSquare, Plus, Rocket, Target } from "lucide-react";
import { toast } from "sonner";
import { AgentDonutChart } from "@/components/workspace/agent-visualizations";

export default function CommandCentrePage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const { user } = useAuth();
  const [projectTitle, setProjectTitle] = useState("Founder Command Centre");
  const [tasks, setTasks] = useState<FounderTask[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const [project, report] = await Promise.all([getProject(projectId, user.uid), getProjectReport(projectId, user.uid)]);
        if (cancelled) return;
        setProjectTitle(project?.title ?? "Founder Command Centre");
        let existing = await getFounderTasks(projectId, user.uid);
        if (!existing.length) {
          const synthesis = (report as any)?.founderSynthesis;
          const phases = Array.isArray(synthesis?.first90Days) ? synthesis.first90Days : [];
          const phaseGroups = phases.map((phase: any) => ({ category: phase.period || "90-day milestone", tasks: Array.isArray(phase.actions) ? phase.actions : [] }));
          const planTasks = (report as any)?.businessPlan?.founderNextMoves ?? [];
          await seedFounderTasks(projectId, user.uid, [...phaseGroups, { category: "Immediate founder move", tasks: planTasks }]);
          existing = await getFounderTasks(projectId, user.uid);
        }
        if (!cancelled) setTasks(existing);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not load founder tasks");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [projectId, user]);

  const completed = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const grouped = useMemo(() => tasks.reduce<Record<string, FounderTask[]>>((groups, task) => {
    (groups[task.category] ??= []).push(task);
    return groups;
  }, {}), [tasks]);

  const toggleTask = async (task: FounderTask) => {
    if (!user) return;
    const next = !task.completed;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: next } : item));
    try {
      await updateFounderTask(task.id, user.uid, next);
    } catch (error) {
      setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: task.completed } : item));
      toast.error(error instanceof Error ? error.message : "Could not update task");
    }
  };

  const handleAddTask = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !newTask.trim() || adding) return;
    setAdding(true);
    try {
      const title = newTask.trim();
      const id = await addFounderTask({ projectId, userId: user.uid, title, description: "Added by the founder.", category: "My tasks" });
      setTasks((current) => [...current, { id, projectId, userId: user.uid, title, description: "Added by the founder.", category: "My tasks", completed: false, createdAt: new Date() }]);
      setNewTask("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add task");
    } finally {
      setAdding(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardNavbar />
        <div className="flex">
          <WorkspaceSidebar projectId={projectId} />
          <main className="min-w-0 flex-1 space-y-6 p-6 lg:p-8">
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl"><div className="mb-3 flex items-center gap-2 text-emerald-200"><Rocket className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-[0.18em]">Founder Command Centre</span></div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Turn the plan into progress.</h1><p className="mt-3 text-sm leading-7 text-slate-200">A practical workspace for the next decisions, experiments and launch milestones in {projectTitle}.</p></div>
                <Link href={`/dashboard/projects/${projectId}/chat`} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/15"><MessageSquare className="h-4 w-4" /> Ask your AI co-founder</Link>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-emerald-100/75">Tasks completed</p><p className="mt-1 text-3xl font-bold">{completed}<span className="text-base font-medium text-emerald-100/70"> / {tasks.length}</span></p></div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-emerald-100/75">Execution progress</p><p className="mt-1 text-3xl font-bold">{progress}%</p></div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-emerald-100/75">Next focus</p><p className="mt-1 text-lg font-bold">{tasks.find((task) => !task.completed)?.category ?? "Choose your next move"}</p></div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-emerald-300 transition-all" style={{ width: `${progress}%` }} /></div>
            </section>

            {tasks.length > 0 && <AgentDonutChart title="Execution progress" description="Live split of founder tasks marked complete versus still open. Toggle tasks below to update this view." data={[{ label: "Completed", value: completed }, { label: "Open", value: Math.max(0, tasks.length - completed) }]} />}

            <section className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Plus className="h-4 w-4 text-primary" /> Add a founder task</div>
              <form onSubmit={handleAddTask} className="flex flex-col gap-2 sm:flex-row"><input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="e.g. Interview 10 potential customers about the pricing model" className="min-w-0 flex-1 rounded-xl border bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900" /><button disabled={adding || !newTask.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50">{adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add task</button></form>
            </section>

            {loading ? <div className="flex items-center gap-3 py-12 text-sm text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Loading your action plan...</div> : tasks.length === 0 ? <div className="rounded-2xl border border-dashed p-10 text-center"><ClipboardList className="mx-auto h-9 w-9 text-muted-foreground" /><h2 className="mt-3 font-semibold">No action items yet</h2><p className="mt-1 text-sm text-muted-foreground">Generate a founder playbook or add your first task above.</p></div> : (
              <div className="space-y-5">
                {Object.entries(grouped).map(([category, groupTasks]) => (
                  <section key={category} className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="mb-4 flex items-center gap-2"><Target className="h-4 w-4 text-primary" /><h2 className="font-semibold">{category}</h2><span className="ml-auto text-xs text-muted-foreground">{groupTasks.filter((task) => task.completed).length}/{groupTasks.length} done</span></div>
                    <div className="space-y-2">
                      {groupTasks.map((task) => <button key={task.id} onClick={() => void toggleTask(task)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900 ${task.completed ? "opacity-65" : ""}`}><span className="mt-0.5">{task.completed ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground" />}</span><span className="min-w-0 flex-1"><span className={`block text-sm font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>{task.title}</span>{task.description && <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{task.description}</span>}</span><ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300" /></button>)}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
