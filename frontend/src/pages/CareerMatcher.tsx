import { motion } from "motion/react";
import { ArrowRight, BadgeIndianRupee, Flame, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ProgressRing";
import { SourceBadge } from "@/components/SourceBadge";
import { cn } from "@/lib/utils";
import type { CareerMatch, Plan } from "@/lib/types";

interface Props {
  plan: Plan;
  onAnalyze: (career: string) => void;
}

function Meta({ icon: Icon, label, value }: { icon: typeof Flame; label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className="mt-0.5 truncate text-sm text-slate-200" title={value}>{value}</div>
    </div>
  );
}

function CareerCard({ c, i, plan, featured, onAnalyze }: { c: CareerMatch; i: number; plan: Plan; featured: boolean; onAnalyze: (t: string) => void }) {
  const isTarget = c.title === plan.target_career;
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.08, duration: 0.35 }}
      data-testid={`career-card-${i}`}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl hover:shadow-violet-950/50",
        featured && "md:col-span-2 xl:col-span-3 bg-gradient-to-br from-[#1B1640] via-[#161F33] to-[#121a2e]",
      )}
    >
      <div className={cn("flex gap-5", featured ? "flex-col sm:flex-row sm:items-center" : "flex-col")}>
        <div className="flex items-start justify-between gap-3 sm:block">
          <ProgressRing value={c.match_score} size={featured ? 116 : 76} stroke={featured ? 10 : 7} label="match" testId={`career-score-${i}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-500">#{i + 1}</span>
            {isTarget && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-semibold text-violet-200" data-testid={`career-target-badge-${i}`}>
                <Target className="size-3" /> Roadmap target
              </span>
            )}
            <SourceBadge source={plan.source} model={plan.model} testId={`career-source-badge-${i}`} />
          </div>
          <h3 className={cn("mt-2 font-bold tracking-tight text-white", featured ? "text-2xl sm:text-3xl" : "text-lg")} data-testid={`career-title-${i}`}>
            {c.title}
          </h3>
          <p className="mt-1 text-sm text-slate-300">{c.summary}</p>
        </div>
      </div>

      <ul className={cn("mt-4 space-y-1.5 text-sm text-slate-300", featured && "sm:columns-2 sm:gap-8")}>
        {c.reasons.map((r) => (
          <li key={r} className="flex gap-2 break-inside-avoid">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet-400" />
            {r}
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#2E3B5B] pt-4">
        <Meta icon={Flame} label="Demand" value={c.demand} />
        <Meta icon={BadgeIndianRupee} label="Salary" value={c.salary_range} />
        <Meta icon={TrendingUp} label="Outlook" value={c.growth_outlook} />
      </div>

      <div className="mt-4 flex flex-1 items-end justify-between gap-3">
        <p className="text-xs text-slate-400">
          <span className="font-semibold text-emerald-300">{c.have_skills.length}</span> skills matched ·{" "}
          <span className="font-semibold text-orange-300">{c.missing_skills.length}</span> to learn
        </p>
        <Button size="sm" variant="outline" onClick={() => onAnalyze(c.title)} data-testid={`career-analyze-btn-${i}`} className="border-indigo-500/50 text-indigo-100 transition-[background-color,transform] hover:bg-indigo-500/15 active:scale-[0.98]">
          Analyze skill gap <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </motion.article>
  );
}

export function CareerMatches({ plan, onAnalyze }: Props) {
  return (
    <section className="space-y-4" data-testid="career-matches-panel">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Career matches</h2>
        <p className="text-sm text-slate-400">Ranked by how well each role fits your skills, interests and goal.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {plan.careers.map((c, i) => (
          <CareerCard key={c.title} c={c} i={i} plan={plan} featured={i === 0} onAnalyze={onAnalyze} />
        ))}
      </div>
    </section>
  );
}
