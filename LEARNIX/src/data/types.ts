import type { Lang } from "@/lib/highlight";

export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface Quiz {
  question: string;
  questionAr: string;
  options: string[];
  optionsAr?: string[];
  answer: number;
  explanation: string;
  explanationAr: string;
}

export interface Section {
  heading: string;
  headingAr: string;
  body?: string;
  bodyAr?: string;
  bullets?: string[];
  bulletsAr?: string[];
  tip?: { kind: "pro" | "warn"; text: string; textAr: string };
  code?: string;
  codeLabel?: string;
}

export interface LessonChallenge {
  prompt: string;
  promptAr: string;
  starterCode: string;
  stdin?: string;
  hint: string;
  hintAr: string;
}

export interface Lesson {
  slug: string;
  title: string;
  titleAr: string;
  minutes: number;
  level: Level;
  summary: string;
  summaryAr: string;
  sections: Section[];
  challenge: LessonChallenge;
  quizzes: Quiz[];
}

export interface Course {
  slug: string;
  title: string;
  titleAr: string;
  tagline: string;
  taglineAr: string;
  description: string;
  descriptionAr: string;
  monogram: string;
  accent: string;
  accentSoft: string;
  lang: Lang;
  fileExt: string;
  lessons: Lesson[];
}
