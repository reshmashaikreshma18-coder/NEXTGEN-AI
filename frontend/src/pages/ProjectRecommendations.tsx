import { motion } from "motion/react";
import { Check, Clock, Copy, Layers } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SourceBadge } from "@/components/SourceBadge";
import { cn } from "@/lib/utils";
import type { Difficulty, Plan, Project } from "@/lib/types";

const TONE: Record<Difficulty, string> = {
  Beginner: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Intermediate: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Advanced: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
};

function brief(p: Project, career: string) {
  return [
    `${p.title} (${p.difficulty}, ~${p.est_hours}h) — portfolio project for ${career}`,
    p.description,
    `Skills: ${p.skills.join(", ")}`,
    "Key features:",
    ...p.features.map((f) => `- ${f}`),
  ].join("\n");
}

export function ProjectsPanel({ plan }: { plan: Plan }) {
  const copy = async (p: Project) => {
    try {
      await navigator.clipboard.writeText(brief(p, plan.target_career));
      toast.success("Project brief copied", { description: p.title });
    } catch {
      toast.error("Couldn't access the clipboard in this browser");
    }
  };

  return (
    <section className="space-y-5" data-testid="projects-panel">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Project recommendations</h2>
          <p className="text-sm text-slate-400">Portfolio builds sized to your current level and aimed at {plan.target_career}.</p>
        </div>
        <SourceBadge source={plan.source} model={plan.model} testId="projects-source-badge" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {plan.projects.map((p, i) => (
          <motion.article
            key={p.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.35 }}
            className={cn(
              "flex flex-col rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl hover:shadow-violet-950/50",
              i === 1 && "xl:translate-y-4 xl:hover:translate-y-3",
            )}
            data-testid={`project-card-${i}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider", TONE[p.difficulty])} data-testid={`project-difficulty-${i}`}>
                {p.difficulty}
              </span>
              <span className="flex items-center gap-1 font-mono text-xs text-slate-300">
                <Clock className="size-3.5" /> ~{p.est_hours}h
              </span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-white" data-testid={`project-title-${i}`}>{p.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{p.description}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-violet-300" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <span key={s} className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-200">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-1 items-end">
              <Button size="sm" variant="outline" onClick={() => copy(p)} data-testid={`project-copy-btn-${i}`} className="w-full border-[#2E3B5B] text-slate-200 hover:border-violet-500 hover:bg-violet-500/10 active:scale-[0.98]">
                <Copy className="size-4" /> Copy project brief
              </Button>
            </div>
          </motion.article>
        ))}
      </div>
      <p className="flex items-center gap-2 pt-4 text-xs text-slate-500">
        <Layers className="size-3.5" /> Tip: your roadmap's capstone week is a great time to build the intermediate project.
      </p>
    </section>
  );
}
