import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowRight,
  BarChart3,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Sparkles,
  Target,
  UserRound,
  Wand2,
  Zap,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AppHeader } from "@/components/AppHeader";
import { ProfileForm } from "@/components/ProfileForm";
import { EMPTY_PROFILE, SAMPLE_STUDENT } from "@/lib/sample";
import { usePlan, useSaveAndGenerate, useStudent } from "@/lib/student";
import type { Engine, StudentProfileInput } from "@/lib/types";

const MODULES = [
  { icon: UserRound, title: "Student profile", body: "Education, year, skills, interests, goal and weekly hours — saved to your profile." },
  { icon: Compass, title: "Career matcher", body: "Ranked tech careers with match %, reasons, demand and salary ranges." },
  { icon: Target, title: "Skill gap analyzer", body: "What you already have vs. what each role needs, with priorities and resources." },
  { icon: Map, title: "Learning roadmap", body: "An 8-week plan of tasks and milestones sized to your study hours." },
  { icon: FolderGit2, title: "Project ideas", body: "Portfolio projects matched to your level and target career." },
  { icon: BarChart3, title: "Progress tracker", body: "Tick off tasks and watch your completion % and milestones grow." },
];

export default function Landing() {
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef<HTMLDivElement>(null);
  const student = useStudent();
  const plan = usePlan();
  const save = useSaveAndGenerate();
  const [seed, setSeed] = useState<{ profile: StudentProfileInput; key: string } | null>(null);

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  useEffect(() => {
    if (location.hash === "#profile") formRef.current?.scrollIntoView({ block: "start" });
  }, [location.hash]);

  const loadSample = () => {
    setSeed({ profile: SAMPLE_STUDENT, key: `sample-${Date.now()}` });
    toast.success("Sample student loaded", { description: "Aarav Patel · 3rd Year B.Tech CS — review and generate." });
    scrollToForm();
  };

  const submit = (profile: StudentProfileInput, engine: Engine) => {
    save.mutate(
      { profile, engine },
      {
        onSuccess: () => {
          toast.success("Profile saved", {
            description: engine === "ai" ? "Claude Sonnet 5.5 is generating your plan…" : "Your demo plan is ready.",
          });
          navigate("/dashboard");
        },
        onError: () => toast.error("Couldn't save your profile", { description: "Please check your connection and try again." }),
      },
    );
  };

  const saved = student.data ?? null;
  const initial = seed?.profile ?? (saved ? { ...EMPTY_PROFILE, ...saved } : EMPTY_PROFILE);
  const formKey = seed?.key ?? (saved ? `saved-${saved.updated_at}` : "empty");
  const hasPlan = !!plan.data && !plan.isError;

  return (
    <div className="app-backdrop relative min-h-screen overflow-x-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <AppHeader>
        {hasPlan && (
          <Link to="/dashboard" className={buttonVariants({ size: "sm" }) + " bg-violet-600 text-white hover:bg-violet-500"} data-testid="header-dashboard-link">
            <LayoutDashboard className="size-4" /> Dashboard
          </Link>
        )}
      </AppHeader>

      <main className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:pt-16">
        {hasPlan && saved && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-700/40 bg-violet-950/30 px-5 py-3" data-testid="welcome-back-banner">
            <p className="text-sm text-violet-100">
              Welcome back, <span className="font-semibold">{saved.name}</span> — your plan for{" "}
              <span className="font-semibold">{plan.data?.target_career || saved.career_goal}</span> is saved.
            </p>
            <Link to="/dashboard" className={buttonVariants({ size: "sm", variant: "outline" }) + " border-violet-500/50 text-violet-100"} data-testid="welcome-open-dashboard-link">
              Open dashboard <ArrowRight className="size-4" />
            </Link>
          </motion.div>
        )}

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <section className="lg:col-span-6 lg:pt-6">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
                <Sparkles className="size-3.5" /> AI-powered career development for students
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[56px]" data-testid="hero-title">
                Your next tech career, <span className="text-gradient">mapped week by week.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                NEXTGEN AI matches you with technology careers, pinpoints your skill gaps, and turns them into a personalised
                roadmap, portfolio projects and a progress tracker you'll actually use.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={loadSample} data-testid="load-sample-student-btn" className="h-12 bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-white shadow-lg shadow-violet-900/40 transition-[transform,filter] hover:brightness-110 active:scale-[0.98]">
                  <Wand2 className="size-5" /> Load sample student
                </Button>
                <Button size="lg" variant="outline" onClick={scrollToForm} data-testid="start-profile-btn" className="h-12 border-[#2E3B5B] px-5 text-slate-100 hover:border-violet-500 hover:bg-violet-500/10 active:scale-[0.98]">
                  Build my profile <ArrowRight className="size-5" />
                </Button>
              </div>
              <div className="mt-8 rounded-2xl border border-[#2E3B5B] bg-[#111827]/70 p-4 backdrop-blur" data-testid="honesty-note">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Honest by design</p>
                <p className="mt-2 text-sm text-slate-300">
                  Every result is labelled with where it came from:{" "}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2E1065] px-2 py-0.5 text-xs font-semibold text-[#DDD6FE]"><Sparkles className="size-3" /> AI generated</span>{" "}
                  by Claude Sonnet 5.5, or{" "}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1E293B] px-2 py-0.5 text-xs font-semibold text-[#93C5FD]"><Zap className="size-3" /> Demo recommendation</span>{" "}
                  from our rule-based engine when AI is unavailable or you choose instant mode.
                </p>
              </div>
            </motion.div>
          </section>

          <section className="scroll-mt-24 lg:col-span-6" id="profile" ref={formRef}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative rounded-3xl border border-[#2E3B5B] bg-[#111827]/85 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-7"
            >
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 animate-float-slow rounded-full bg-violet-600/25 blur-3xl" />
              <ProfileForm key={formKey} initial={initial} pending={save.isPending} onSubmit={submit} onLoadSample={loadSample} />
            </motion.div>
          </section>
        </div>

        <section className="mt-24 grid gap-10 lg:grid-cols-12" data-testid="modules-section">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Six tools · one plan</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">Everything from “what should I become?” to “what do I do this week?”</h2>
            <img
              src="https://images.unsplash.com/photo-1513258496099-48168024aec0?crop=entropy&cs=srgb&fm=jpg&q=70&w=900"
              alt="Student working on a laptop"
              className="mt-6 hidden aspect-[4/3] w-full rounded-2xl border border-[#2E3B5B] object-cover opacity-90 lg:block"
              loading="lazy"
            />
          </div>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-[#2E3B5B] bg-[#2E3B5B] sm:grid-cols-2 lg:col-span-8">
            {MODULES.map((m, i) => (
              <li key={m.title} className="group bg-[#111827] p-6 transition-colors duration-300 hover:bg-[#161F33]" data-testid={`module-item-${i}`}>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-500">0{i + 1}</span>
                  <m.icon className="size-5 text-violet-300 transition-transform duration-300 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">{m.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{m.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="relative border-t border-indigo-900/40 py-6 text-center text-xs text-slate-500">
        NEXTGEN AI · Built for student hackathons · Your profile is stored per browser
      </footer>
    </div>
  );
}
