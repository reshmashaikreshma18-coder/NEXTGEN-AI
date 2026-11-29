import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, Clock, Flag, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProgressRing } from "@/components/ProgressRing";
import type { Plan } from "@/lib/types";

interface Props {
  plan: Plan;
  resetting: boolean;
  onReset: () => void;
}

function Stat({ icon: Icon, label, value, testId }: { icon: typeof Clock; label: string; value: string; testId: string }) {
  return (
    <div className="rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className="mt-2 font-heading text-2xl font-bold text-white" data-testid={testId}>{value}</div>
    </div>
  );
}

export function ProgressPanel({ plan, resetting, onReset }: Props) {
  const [confirm, setConfirm] = useState(false);
  const pr = plan.progress;
  const done = new Set(plan.completed_task_ids);
  const current = pr.weeks.find((w) => w.completed < w.total)?.week;
  const chart = pr.weeks.map((w) => ({ name: `W${w.week}`, Completed: w.completed, Remaining: w.total - w.completed }));
  const completedTasks = plan.roadmap.flatMap((wk) => wk.tasks.filter((t) => done.has(t.id)).map((t) => ({ ...t, week: wk.week })));

  return (
    <section className="space-y-5" data-testid="progress-panel">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Progress tracker</h2>
          <p className="text-sm text-slate-400">Completion across your {plan.roadmap.length}-week roadmap, saved to your profile.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setConfirm(true)} disabled={pr.completed_tasks === 0} data-testid="reset-progress-btn" className="border-red-500/40 text-red-200 hover:bg-red-500/10">
          <RotateCcw className="size-4" /> Reset progress
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-violet-800/50 bg-gradient-to-br from-[#1B1640] to-[#161F33] p-6 lg:col-span-4">
          <ProgressRing value={pr.percent} size={168} stroke={14} label="complete" testId="progress-overall-ring" />
          <p className="text-center text-sm text-slate-300" data-testid="progress-summary-text">
            {pr.completed_tasks} of {pr.total_tasks} tasks done
            {current ? ` · you're on week ${current}` : pr.total_tasks ? " · roadmap complete!" : ""}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-8">
          <Stat icon={CheckCircle2} label="Tasks completed" value={`${pr.completed_tasks}/${pr.total_tasks}`} testId="progress-tasks-stat" />
          <Stat icon={Clock} label="Study hours done" value={`${pr.hours_completed}/${pr.hours_total}h`} testId="progress-hours-stat" />
          <Stat icon={Trophy} label="Milestones" value={`${pr.milestones_achieved}/${pr.weeks.length}`} testId="progress-milestones-stat" />
          <Stat icon={Flag} label="Current week" value={current ? `Week ${current}` : "Done"} testId="progress-current-week-stat" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-5" data-testid="progress-weekly-chart">
        <h3 className="text-lg font-semibold text-white">Weekly completion</h3>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart} margin={{ left: -20, right: 8, top: 4 }}>
              <CartesianGrid stroke="#2E3B5B" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} allowDecimals={false} fontSize={12} />
              <Tooltip
                cursor={{ fill: "rgba(124,58,237,0.08)" }}
                contentStyle={{ background: "#111827", border: "1px solid #2E3B5B", borderRadius: 12, color: "#F8FAFC" }}
                formatter={(value: number, name: string) => [`${value} tasks`, name]}
              />
              <Bar dataKey="Completed" stackId="a" fill="#8B5CF6" radius={[0, 0, 4, 4]} />
              <Bar dataKey="Remaining" stackId="a" fill="#1E293B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-5" data-testid="completed-tasks-list">
        <h3 className="text-lg font-semibold text-white">Completed tasks</h3>
        {completedTasks.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">Nothing ticked off yet. Open the Roadmap tab and complete your first task.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#2E3B5B]">
            {completedTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm" data-testid={`completed-task-${t.id}`}>
                <span className="flex min-w-0 items-center gap-2 text-slate-200">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                  <span className="truncate">{t.title}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-slate-400">W{t.week} · {t.hours}h</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="border-[#2E3B5B] bg-[#111827]" data-testid="reset-progress-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading text-white">Reset all progress?</DialogTitle>
            <DialogDescription>All {pr.completed_tasks} completed tasks will be unticked. Your plan stays the same.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)} data-testid="reset-progress-cancel-btn">Cancel</Button>
            <Button
              variant="destructive"
              disabled={resetting}
              data-testid="reset-progress-confirm-btn"
              onClick={() => {
                onReset();
                setConfirm(false);
              }}
            >
              Reset progress
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
