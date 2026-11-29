import { motion } from "motion/react";
import { BookOpen, CheckCircle2, CircleDashed, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SourceBadge } from "@/components/SourceBadge";
import { cn } from "@/lib/utils";
import type { MissingSkill, Plan, Priority } from "@/lib/types";

interface Props {
  plan: Plan;
  career: string;
  onCareerChange: (c: string) => void;
}

const PRIORITY_TONE: Record<Priority, string> = {
  High: "bg-red-500/15 text-red-300 border-red-500/30",
  Medium: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  "Nice-to-have": "bg-slate-500/15 text-slate-300 border-slate-500/30",
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function SkillGapPanel({ plan, career, onCareerChange }: Props) {
  const match = plan.careers.find((c) => c.title === career) ?? plan.careers[0];
  const detailed = plan.skill_gap && plan.skill_gap.career === match?.title ? plan.skill_gap : null;
  const have = detailed ? detailed.have : match?.have_skills ?? [];
  const missing: MissingSkill[] = detailed
    ? detailed.missing
    : (match?.missing_skills ?? []).map((name, i, arr) => ({
        name,
        priority: i < Math.ceil(arr.length / 2) ? "High" : i < arr.length - 1 ? "Medium" : "Nice-to-have",
        est_time: "",
        resource: "",
      }));
  const readiness = detailed
    ? detailed.readiness
    : match && match.required_skills.length
      ? Math.round((100 * match.have_skills.length) / match.required_skills.length)
      : 0;

  return (
    <section className="space-y-5" data-testid="skill-gap-panel">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Skill gap analyzer</h2>
          <p className="text-sm text-slate-400">Your current skills compared with what the role requires.</p>
        </div>
        <div className="flex items-center gap-2">
          <SourceBadge source={plan.source} model={plan.model} testId="skill-gap-source-badge" />
          <Select value={match?.title ?? ""} onValueChange={(v: string) => onCareerChange(v)}>
            <SelectTrigger className="h-9 min-w-[14rem] bg-[#0F1626]" data-testid="skill-gap-career-select">
              <SelectValue>{(v) => String(v ?? "")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {plan.careers.map((c) => (
                <SelectItem key={c.title} value={c.title} data-testid={`skill-gap-career-option-${slug(c.title)}`}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2E3B5B] bg-[#161F33] p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Readiness for {match?.title}</span>
          <span className="font-heading text-3xl font-bold text-white" data-testid="skill-gap-readiness">{readiness}%</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#0F1626]">
          <motion.div
            key={match?.title}
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
            initial={{ width: 0 }}
            animate={{ width: `${readiness}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {have.length} of {have.length + missing.length} required skills covered
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-2xl border border-emerald-900/50 bg-[#0f1f22] p-5 lg:col-span-2" data-testid="skills-have-list">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
            <CheckCircle2 className="size-5 text-emerald-400" /> Skills you have
          </h3>
          {have.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {have.map((s) => (
                <span key={s} className="rounded-lg border border-emerald-500/30 bg-[#064E3B] px-2.5 py-1 text-sm text-[#6EE7B7]" data-testid={`skill-have-${slug(s)}`}>
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">None of the core skills yet — that's fine, the roadmap starts from the foundations.</p>
          )}
        </div>

        <div className="rounded-2xl border border-orange-900/40 bg-[#1f1712] p-5 lg:col-span-3" data-testid="skills-missing-list">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
            <CircleDashed className="size-5 text-orange-300" /> Critical gaps to bridge
          </h3>
          {missing.length === 0 ? (
            <p className="mt-4 text-sm text-slate-300">You already cover every core skill for this role. Focus on projects and depth.</p>
          ) : (
            <ul className="mt-4 divide-y divide-orange-950/60">
              {missing.map((m) => (
                <li key={m.name} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between" data-testid={`skill-missing-${slug(m.name)}`}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg border border-orange-500/30 bg-[#451A03] px-2.5 py-0.5 text-sm font-medium text-[#FDBA74]">{m.name}</span>
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider", PRIORITY_TONE[m.priority])}>{m.priority}</span>
                    </div>
                    {m.resource && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-400">
                        <BookOpen className="mt-0.5 size-3.5 shrink-0 text-violet-300" /> {m.resource}
                      </p>
                    )}
                  </div>
                  {m.est_time && (
                    <span className="flex shrink-0 items-center gap-1 font-mono text-xs text-slate-300">
                      <Clock className="size-3.5" /> {m.est_time}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {!detailed && missing.length > 0 && (
            <p className="mt-4 rounded-lg border border-indigo-900/60 bg-indigo-950/30 p-3 text-xs text-indigo-200" data-testid="skill-gap-summary-note">
              Quick comparison for an alternative career. Set “{match?.title}” as your career goal and regenerate to get time estimates, resources and a full roadmap for it.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
