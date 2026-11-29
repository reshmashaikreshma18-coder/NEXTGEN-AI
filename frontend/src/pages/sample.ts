import type { StudentProfileInput } from "@/lib/types";

export const SAMPLE_STUDENT: StudentProfileInput = {
  name: "Aarav Patel",
  education: "B.Tech Computer Science",
  year: "3rd Year",
  skills: ["Python", "JavaScript", "HTML/CSS", "Git", "SQL"],
  interests: ["Machine Learning", "Web Development", "Startups"],
  career_goal: "AI/ML Engineer",
  weekly_hours: 15,
};

export const EMPTY_PROFILE: StudentProfileInput = {
  name: "",
  education: "",
  year: "",
  skills: [],
  interests: [],
  career_goal: "",
  weekly_hours: 10,
};

export const YEARS = ["1st Year", "2nd Year", "3rd Year", "Final Year", "Graduated"];

export const EDUCATION_OPTIONS = [
  "B.Tech Computer Science",
  "B.Tech Information Technology",
  "B.E. Electronics & Communication",
  "BCA",
  "B.Sc Computer Science",
  "B.Sc Data Science",
  "MCA",
  "M.Tech",
];

export const SKILL_SUGGESTIONS = [
  "Python", "JavaScript", "TypeScript", "HTML/CSS", "React", "Node.js", "SQL", "Git", "Java", "C++",
  "DSA", "Linux", "Docker", "AWS", "Pandas & NumPy", "Statistics", "Machine Learning", "Deep Learning",
  "PyTorch", "Excel", "Networking", "Bash", "Kotlin", "Flutter", "UI/UX Design", "REST APIs",
];

export const INTEREST_SUGGESTIONS = [
  "Machine Learning", "Web Development", "Cloud Computing", "Cybersecurity", "Data Analytics",
  "Mobile Apps", "DevOps", "Startups", "Generative AI", "Big Data", "UI Design", "Open Source",
];

export const CAREER_GOALS = [
  "AI/ML Engineer", "Full Stack Developer", "Data Scientist", "Cloud Engineer", "DevOps Engineer",
  "Cybersecurity Analyst", "Mobile App Developer", "Data Engineer",
];

export function paceLabel(hours: number): { label: string; tone: string } {
  if (hours < 8) return { label: "Light pace", tone: "text-sky-300 bg-sky-500/10 border-sky-500/30" };
  if (hours < 20) return { label: "Steady pace", tone: "text-violet-200 bg-violet-500/15 border-violet-500/30" };
  return { label: "Intensive pace", tone: "text-amber-200 bg-amber-500/10 border-amber-500/30" };
}
