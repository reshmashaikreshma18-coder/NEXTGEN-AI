// Hand-written mirrors of backend/models/career.py — keep in sync with the Pydantic models.

export type Engine = "ai" | "demo";
export type Priority = "High" | "Medium" | "Nice-to-have";
export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface StudentProfileInput {
  name: string;
  education: string;
  year: string;
  skills: string[];
  interests: string[];
  career_goal: string;
  weekly_hours: number;
}

export interface Student extends StudentProfileInput {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface CareerMatch {
  title: string;
  match_score: number;
  summary: string;
  reasons: string[];
  demand: string;
  salary_range: string;
  growth_outlook: string;
  required_skills: string[];
  have_skills: string[];
  missing_skills: string[];
}

export interface MissingSkill {
  name: string;
  priority: Priority;
  est_time: string;
  resource: string;
}

export interface SkillGap {
  career: string;
  have: string[];
  missing: MissingSkill[];
  readiness: number;
}

export interface RoadmapTask {
  id: string;
  title: string;
  hours: number;
  resource: string;
}

export interface RoadmapWeek {
  week: number;
  theme: string;
  milestone: string;
  tasks: RoadmapTask[];
}

export interface Project {
  title: string;
  difficulty: Difficulty;
  description: string;
  skills: string[];
  features: string[];
  est_hours: number;
}

export interface WeekProgress {
  week: number;
  total: number;
  completed: number;
}

export interface Progress {
  total_tasks: number;
  completed_tasks: number;
  percent: number;
  hours_total: number;
  hours_completed: number;
  milestones_achieved: number;
  weeks: WeekProgress[];
}

export interface Plan {
  student_id: string;
  status: "generating" | "ready";
  engine_requested: Engine;
  source: Engine | null;
  model: string | null;
  fallback_reason: string | null;
  started_at: string;
  generated_at: string | null;
  target_career: string;
  careers: CareerMatch[];
  skill_gap: SkillGap | null;
  roadmap: RoadmapWeek[];
  projects: Project[];
  completed_task_ids: string[];
  progress: Progress;
}

export interface GeneratePlanRequest {
  engine: Engine;
}

export interface TaskToggle {
  completed: boolean;
}
