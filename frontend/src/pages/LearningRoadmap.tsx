import { Clock, ExternalLink, Trophy } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { SourceBadge } from "@/components/SourceBadge";
import { cn } from "@/lib/utils";
import type { Plan, RoadmapTask, RoadmapWeek } from "@/lib/types";

interface Props {
  plan: Plan;
  onToggle: (week: RoadmapWeek, task: RoadmapTask, completed: boolean) => void;
}

export function RoadmapPanel({ plan, onToggle }: Props) {
  const done = new Set(plan.completed_task_ids);
  return (
    <section className="space-y-5" data-testid="roadmap-panel">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Learning roadmap</h2>
          <p className="text-sm text-slate-400">
            {plan.roadmap.length} weeks toward <span className="text-violet-200">{plan.target_career}</span>. Tick tasks off as you go — progress is saved automatically.
          </p>
        </div>
        <SourceBadge source={plan.source} model={plan.model} testId="roadmap-source-badge" />
      </div>

      <ol className="relative ml-3 space-y-6 border-l-2 border-indigo-900/60 pl-6 sm:ml-4 sm:pl-8">
        {plan.roadmap.map((wk) => {
          const count = wk.tasks.filter((t) => done.has(t.id)).length;
          const complete = wk.tasks.length > 0 && count === wk.tasks.length;
          const hours = wk.tasks.reduce((s, t) => s + t.hours, 0);
          return (
            <li key={wk.week} className="relative" data-testid={`roadmap-week-${wk.week}`}>
              <span
                className={cn(
                  "absolute -left-[37px] top-4 grid size-6 place-items-center rounded-full border-2 font-mono text-[10px] font-bold sm:-left-[45px]",
                  complete ? "border-emerald-400 bg-emerald-500 text-[#0B0F19]" : "border-violet-500 bg-[#0B0F19] text-violet-200",
                )}
              >
                {wk.week}
              </span>
              <div className={cn("rounded-2xl border bg-[#161F33] p-5 transition-[border-color] duration-300", complete ? "border-emerald-700/60" : "border-[#2E3B5B]")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      Week {wk.week} · <span className="font-mono normal-case">{hours.toFixed(1).replace(/\.0$/, "")} hrs</span>
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-white">{wk.theme}</h3>
                  </div>
                  <span className="font-mono text-sm text-slate-300" data-testid={`roadmap-week-count-${wk.week}`}>
                    {count}/{wk.tasks.length}
                  </span>
                </div>

                <ul className="mt-4 space-y-2">
                  {wk.tasks.map((t) => {
                    const checked = done.has(t.id);
                    return (
                      <li key={t.id}>
                        <label
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-[background-color,border-color] duration-200 hover:border-[#2E3B5B] hover:bg-[#0F1626]",
                            checked && "bg-[#0F1626]/60",
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(c) => onToggle(wk, t, Boolean(c))}
                            aria-label={`Mark "${t.title}" as ${checked ? "not done" : "done"}`}
                            data-testid={`roadmap-task-checkbox-${t.id}`}
                            className="mt-0.5"
                          />
                          <span className="min-w-0 flex-1">
                            <span className={cn("block text-sm transition-colors duration-200", checked ? "text-slate-500 line-through" : "text-slate-100")} data-testid={`roadmap-task-title-${t.id}`}>
                              {t.title}
                            </span>
                            {t.resource && (
                              <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                                <ExternalLink className="size-3" /> {t.resource}
                              </span>
                            )}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 font-mono text-xs text-slate-400">
                            <Clock className="size-3" />
                            {t.hours}h
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>

                <div
                  className={cn(
                    "mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-sm",
                    complete ? "border-emerald-600/50 bg-emerald-500/10 text-emerald-200" : "border-violet-800/50 bg-violet-950/30 text-violet-200",
                  )}
                  data-testid={`roadmap-milestone-${wk.week}`}
                  data-achieved={complete}
                >
                  <Trophy className={cn("size-4 shrink-0", complete ? "text-emerald-300" : "text-violet-300")} />
                  <span className="font-semibold">{complete ? "Milestone achieved:" : "Milestone:"}</span>
                  <span className="min-w-0">{wk.milestone}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
