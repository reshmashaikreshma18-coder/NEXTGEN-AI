import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { BarChart3, Compass, FolderGit2, Map, Pencil, Sparkles, Target } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppHeader } from "@/components/AppHeader";
import { RegenerateDialog } from "@/components/RegenerateDialog";
import { SourceBadge } from "@/components/SourceBadge";
import { CareerMatches } from "@/components/dashboard/CareerMatches";
import { GeneratingState } from "@/components/dashboard/GeneratingState";
import { ProgressPanel } from "@/components/dashboard/ProgressPanel";
import { ProjectsPanel } from "@/components/dashboard/ProjectsPanel";
import { RoadmapPanel } from "@/components/dashboard/RoadmapPanel";
import { SkillGapPanel } from "@/components/dashboard/SkillGapPanel";
import { StudentSidebar } from "@/components/dashboard/StudentSidebar";
import { usePlan, useRegenerate, useResetProgress, useStudent, useToggleTask } from "@/lib/student";
import type { Engine, Plan, RoadmapTask, RoadmapWeek } from "@/lib/types";

const TABS = [
  { value: "careers", label: "Career matches", icon: Compass },
  { value: "skills", label: "Skill gap", icon: Target },
  { value: "roadmap", label: "Roadmap", icon: Map },
  { value: "projects", label: "Projects", icon: FolderGit2 },
  { value: "progress", label: "Progress", icon: BarChart3 },
];

function EmptyState({ failed }: { failed: boolean }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center" data-testid="dashboard-empty-state">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-violet-600/20">
        <Sparkles className="size-7 text-violet-300" />
      </span>
      <h1 className="mt-5 text-3xl font-bold text-white">{failed ? "Your plan isn't reachable right now" : "No career plan yet"}</h1>
      <p className="mt-3 text-slate-400">
        {failed
          ? "We couldn't reach the server. Your data is safe — try again in a moment."
          : "Create your student profile and NEXTGEN AI will build your career matches, skill gaps, roadmap and projects."}
      </p>
      <Link to="/#profile" className={buttonVariants({ size: "lg" }) + " mt-8 bg-violet-600 text-white hover:bg-violet-500"} data-testid="empty-create-profile-link">
        Create my profile
      </Link>
    </div>
  );
}

export default function Dashboard() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get("tab")) ? (params.get("tab") as string) : "careers";
  const setTab = (v: string) => setParams({ tab: v }, { replace: true });

  const student = useStudent();
  const planQ = usePlan();
  const regenerate = useRegenerate();
  const toggle = useToggleTask();
  const reset = useResetProgress();
  const [gapCareer, setGapCareer] = useState<string | null>(null);

  const plan: Plan | null = planQ.isError ? null : planQ.data ?? null;

  const doRegenerate = (engine: Engine) =>
    regenerate.mutate(engine, {
      onSuccess: () => {
        setGapCareer(null);
        toast.success(engine === "ai" ? "Regenerating with Claude Sonnet 5.5…" : "New demo plan ready");
      },
      onError: () => toast.error("Couldn't regenerate the plan"),
    });

  const onToggle = (wk: RoadmapWeek, task: RoadmapTask, completed: boolean) => {
    if (!plan) return;
    const others = wk.tasks.filter((t) => t.id !== task.id).every((t) => plan.completed_task_ids.includes(t.id));
    toggle.mutate(
      { taskId: task.id, completed },
      {
        onSuccess: (p) => {
          if (completed && others) toast.success(`🏆 Week ${wk.week} milestone achieved!`, { description: wk.milestone });
          else if (completed) toast.success("Task completed", { description: `${p.progress.percent}% of your roadmap done` });
        },
        onError: () => toast.error("Couldn't save that task — please retry"),
      },
    );
  };

  const doReset = () =>
    reset.mutate(undefined, {
      onSuccess: () => toast.success("Progress reset"),
      onError: () => toast.error("Couldn't reset progress"),
    });

  return (
    <div className="app-backdrop relative min-h-screen overflow-x-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <AppHeader>
        <Link to="/#profile" className={buttonVariants({ variant: "ghost", size: "sm" }) + " text-slate-200"} data-testid="header-edit-profile-link">
          <Pencil className="size-4" /> <span className="hidden sm:inline">Edit profile</span>
        </Link>
        {plan && <RegenerateDialog pending={regenerate.isPending} onConfirm={doRegenerate} />}
      </AppHeader>

      <main className="relative">
        {planQ.isPending ? (
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6" data-testid="dashboard-loading">
            <div className="h-28 animate-pulse rounded-2xl bg-[#161F33]" />
            <div className="h-72 animate-pulse rounded-2xl bg-[#161F33]" />
          </div>
        ) : !plan ? (
          <EmptyState failed={planQ.isError} />
        ) : plan.status === "generating" ? (
          <GeneratingState plan={plan} onUseDemo={() => doRegenerate("demo")} />
        ) : (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <StudentSidebar student={student.data} plan={plan} />
            </div>
            <div className="min-w-0 space-y-6 lg:col-span-9">
              <div className="relative overflow-hidden rounded-3xl border border-violet-800/50 bg-gradient-to-br from-[#1B1640] via-[#141b31] to-[#0f172a] p-6 sm:p-8" data-testid="target-career-banner">
                <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-violet-600/25 blur-3xl" />
                <div className="relative flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Your target career</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl" data-testid="target-career-title">{plan.target_career}</h1>
                    <p className="mt-2 text-sm text-slate-300">
                      {plan.careers.length} career matches · {plan.skill_gap?.missing.length ?? 0} skills to learn · {plan.roadmap.length}-week roadmap · {plan.projects.length} projects
                    </p>
                  </div>
                  <SourceBadge source={plan.source} model={plan.model} testId="banner-source-badge" />
                </div>
                {plan.source === "demo" && (
                  <p className="relative mt-4 text-xs text-sky-200/80" data-testid="demo-disclaimer">
                    Demo recommendations — produced by a rule-based engine, not by AI.
                  </p>
                )}
              </div>

              <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
                <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-2xl border border-[#2E3B5B] bg-[#111827]/90 p-1.5 sm:w-auto" data-testid="dashboard-tabs">
                  {TABS.map((t) => (
                    <TabsTrigger key={t.value} value={t.value} data-testid={`tab-${t.value}`} className="gap-1.5 rounded-xl px-3 py-2 text-slate-300 data-[selected]:bg-violet-600 data-[selected]:text-white">
                      <t.icon className="size-4" /> {t.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div className="mt-6">
                  <TabsContent value="careers">
                    <CareerMatches
                      plan={plan}
                      onAnalyze={(c) => {
                        setGapCareer(c);
                        setTab("skills");
                      }}
                    />
                  </TabsContent>
                  <TabsContent value="skills">
                    <SkillGapPanel plan={plan} career={gapCareer ?? plan.target_career} onCareerChange={setGapCareer} />
                  </TabsContent>
                  <TabsContent value="roadmap">
                    <RoadmapPanel plan={plan} onToggle={onToggle} />
                  </TabsContent>
                  <TabsContent value="projects">
                    <ProjectsPanel plan={plan} />
                  </TabsContent>
                  <TabsContent value="progress">
                    <ProgressPanel plan={plan} resetting={reset.isPending} onReset={doReset} />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
