import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EngineChooser } from "@/components/EngineChooser";
import { TagInput } from "@/components/TagInput";
import {
  CAREER_GOALS,
  EDUCATION_OPTIONS,
  INTEREST_SUGGESTIONS,
  SKILL_SUGGESTIONS,
  YEARS,
  paceLabel,
} from "@/lib/sample";
import type { Engine, StudentProfileInput } from "@/lib/types";

interface Props {
  initial: StudentProfileInput;
  pending: boolean;
  onSubmit: (profile: StudentProfileInput, engine: Engine) => void;
  onLoadSample: () => void;
}

type Errors = Partial<Record<keyof StudentProfileInput, string>>;

export function ProfileForm({ initial, pending, onSubmit, onLoadSample }: Props) {
  const [p, setP] = useState<StudentProfileInput>(initial);
  const [engine, setEngine] = useState<Engine>("ai");
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof StudentProfileInput>(k: K, v: StudentProfileInput[K]) => {
    setP((prev) => ({ ...prev, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const pace = paceLabel(p.weekly_hours);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!p.name.trim()) next.name = "Please enter your name";
    if (!p.education.trim()) next.education = "Tell us what you study";
    if (!p.year) next.year = "Choose your year";
    if (!p.career_goal.trim()) next.career_goal = "Pick or type a career goal";
    if (p.interests.length === 0) next.interests = "Add at least one interest";
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit({ ...p, name: p.name.trim(), education: p.education.trim(), career_goal: p.career_goal.trim() }, engine);
  };

  const err = (k: keyof StudentProfileInput) =>
    errors[k] ? (
      <p className="text-xs text-red-400" data-testid={`profile-error-${k}`}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} className="space-y-5" data-testid="profile-form" noValidate>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Step 1 · Student profile</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">Tell us about you</h2>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onLoadSample} data-testid="form-load-sample-btn" className="border-violet-500/50 text-violet-100 hover:bg-violet-500/15">
          <Wand2 className="size-4" /> Load sample student
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Priya Sharma" data-testid="profile-name-input" className="h-10 bg-[#0F1626]" />
          {err("name")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="education">Education</Label>
          <Input id="education" list="education-options" value={p.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. B.Tech Computer Science" data-testid="profile-education-input" className="h-10 bg-[#0F1626]" />
          <datalist id="education-options">
            {EDUCATION_OPTIONS.map((o) => <option key={o} value={o} />)}
          </datalist>
          {err("education")}
        </div>
        <div className="space-y-1.5">
          <Label>Year of study</Label>
          <Select value={p.year} onValueChange={(v: string) => set("year", v)}>
            <SelectTrigger className="h-10 w-full bg-[#0F1626]" data-testid="profile-year-select">
              <SelectValue>{(v) => (v ? String(v) : <span className="text-muted-foreground">Select year</span>)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={y} value={y} data-testid={`profile-year-option-${y.toLowerCase().replace(/\s+/g, "-")}`}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {err("year")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal">Career goal</Label>
          <Input id="goal" list="goal-options" value={p.career_goal} onChange={(e) => set("career_goal", e.target.value)} placeholder="e.g. AI/ML Engineer" data-testid="profile-career-goal-input" className="h-10 bg-[#0F1626]" />
          <datalist id="goal-options">
            {CAREER_GOALS.map((o) => <option key={o} value={o} />)}
          </datalist>
          {err("career_goal")}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Current skills</Label>
        <TagInput value={p.skills} onChange={(v) => set("skills", v)} suggestions={SKILL_SUGGESTIONS} placeholder="Type a skill and press Enter" testId="profile-skills" />
      </div>

      <div className="space-y-1.5">
        <Label>Interests</Label>
        <TagInput value={p.interests} onChange={(v) => set("interests", v)} suggestions={INTEREST_SUGGESTIONS} placeholder="e.g. Machine Learning" testId="profile-interests" chipTone="indigo" />
        {err("interests")}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="hours">Weekly study hours</Label>
          <span className="flex items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${pace.tone}`} data-testid="profile-pace-badge">{pace.label}</span>
            <span className="font-mono text-sm text-violet-200" data-testid="profile-hours-value">{p.weekly_hours} hrs/wk</span>
          </span>
        </div>
        <input id="hours" type="range" min={2} max={40} step={1} value={p.weekly_hours} onChange={(e) => set("weekly_hours", Number(e.target.value))} data-testid="profile-hours-slider" className="range-purple w-full cursor-pointer" />
      </div>

      <div className="space-y-2">
        <Label>Recommendation engine</Label>
        <EngineChooser value={engine} onChange={setEngine} />
      </div>

      <Button type="submit" disabled={pending} data-testid="generate-plan-btn" className="h-12 w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-base font-semibold text-white shadow-lg shadow-violet-900/40 transition-[transform,box-shadow,filter] duration-200 hover:brightness-110 hover:shadow-violet-700/40 active:scale-[0.98]">
        {pending ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
        {pending ? "Saving profile…" : "Generate my career plan"}
      </Button>
    </form>
  );
}
