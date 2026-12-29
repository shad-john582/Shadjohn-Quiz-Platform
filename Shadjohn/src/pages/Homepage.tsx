import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getDashboardPathForRole } from "../components/ProtectedRoute";
import { QuickQuizModal } from "../components/modals/QuickQuizModal";
import { HeroProductPreview } from "../components/landing/HeroProductPreview";
import { ProductShowcase } from "../components/landing/ProductShowcase";
import { SUBJECT_CATALOG } from "../data/subjects";
import { getSubjectQuestionStats } from "../utils/platformData";
import type { SubjectCategory } from "../types/quiz";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Create your account",
    summary: "Sign up in seconds as a Student or Teacher—no complex setup.",
    detail:
      "Students get a personal progress workspace, quiz history, and learning milestones. Teachers unlock classroom management, Group A & B organization, and custom question creation.",
  },
  {
    step: "02",
    title: "Choose a subject and difficulty level",
    summary: "Pick from 10 subjects across Beginner and Advanced tiers.",
    detail:
      "Start with foundational concepts or test deeper mastery. Each quiz displays question count, time allowance, and pass threshold upfront.",
  },
  {
    step: "03",
    title: "Take interactive quizzes",
    summary: "Stay focused with a live timer, step pills, and review flags.",
    detail:
      "Move cleanly between questions, flag tricky items to revisit, and confirm your attempt before final submission.",
  },
  {
    step: "04",
    title: "Review results and improve",
    summary: "Read explanations, explore topic tips, and track your growth.",
    detail:
      "Understand why each answer is right, revisit missed questions anytime in Quiz History, and watch your accuracy climb across subjects.",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is Shadjohn Quiz Platform?",
    answer:
      "Shadjohn Quiz Platform is an interactive educational web application where students practice across core academic subjects with instant explanations, while teachers organize classrooms, assign groups, create questions, and run assessments.",
  },
  {
    question: "Is the platform suitable for beginners?",
    answer:
      "Yes. Subjects offer both Beginner and Advanced difficulty levels so learners can build confidence with foundational questions before stepping up to harder challenges.",
  },
  {
    question: "How do I start taking quizzes?",
    answer:
      "You can try a 3-question Quick Quiz right here on the homepage without registering. To save scores and track progress, create a free student account, choose a subject and difficulty level, review the briefing, and begin.",
  },
  {
    question: "Can I review my incorrect answers?",
    answer:
      "Yes. After submitting a quiz—and anytime later in Quiz History—you can inspect your selected answer, the correct option, a clear explanation, and a Learn More concept breakdown.",
  },
  {
    question: "How does the platform track my progress?",
    answer:
      "Your Student Dashboard and Analytics views calculate real metrics from your completed quizzes, including average score, pass rate, subject strengths, learning streak days, XP level, and weekly goals.",
  },
  {
    question: "Can teachers create classrooms?",
    answer:
      "Yes. Teacher accounts can create classrooms, share invite codes, enroll students, organize learners into Group A and Group B, create custom questions, and publish assessments.",
  },
  {
    question: "Can students participate in group competitions?",
    answer:
      "Yes. Group A and Group B serve as regular classroom groups for daily organization and activities, and teachers can optionally launch a single-device or same-browser classroom competition between them.",
  },
  {
    question: "Can I use the platform on my mobile phone?",
    answer:
      "Yes. Every page, navigation menu, quiz workspace, dashboard chart, and modal is designed to adapt cleanly across mobile phones, tablets, and desktop screens.",
  },
  {
    question: "How are my quiz results stored?",
    answer:
      "In this front-end prototype stage, your profile, quiz history, achievements, classrooms, and custom questions are stored locally in your browser's local storage, scoped by user ID.",
  },
  {
    question: "Can I explore the platform before creating an account?",
    answer:
      "Yes. You can browse all sections, explore available subjects, inspect product previews, and take a 3-question Quick Quiz preview immediately without signing up.",
  },
];

const CATEGORIES: Array<"All" | SubjectCategory> = [
  "All",
  "STEM",
  "Languages & Humanities",
  "Social Sciences",
  "General",
];

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const wasClassroomClosed = searchParams.get("dismissed") === "1";

  const [quickQuizOpen, setQuickQuizOpen] = useState(false);
  const [quickQuizSubject, setQuickQuizSubject] = useState<string | undefined>(
    undefined
  );
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | SubjectCategory
  >("All");
  const [activeStep, setActiveStep] = useState(0);
  const [audienceTab, setAudienceTab] = useState<"student" | "teacher">(
    "student"
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const subjectStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { total: number; beginner: number; advanced: number }
    >();
    SUBJECT_CATALOG.forEach((subj) => {
      map.set(subj.name, getSubjectQuestionStats(subj.name));
    });
    return map;
  }, []);

  const filteredSubjects = useMemo(() => {
    if (selectedCategory === "All") return SUBJECT_CATALOG;
    return SUBJECT_CATALOG.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const openQuickQuiz = (subjectName?: string) => {
    setQuickQuizSubject(subjectName);
    setQuickQuizOpen(true);
  };

  return (
    <main className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {wasClassroomClosed && (
        <div className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            You have exited the classroom session (the classroom was closed by
            the teacher).
          </span>
          <div className="flex items-center gap-2.5">
            {user && (
              <Link
                to={getDashboardPathForRole(user.role)}
                className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white py-14 dark:border-slate-900 dark:from-slate-900/80 dark:via-slate-950 dark:to-slate-950 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-300">
              <Sparkles size={13} />
              The Future of Interactive Learning
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              Learning just got a lot{" "}
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                more exciting.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Discover your potential through interactive quizzes, personalized
              difficulty paths, instant explanations, and meaningful progress
              tracking. Learn smarter, play better, and grow every day.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={
                  user
                    ? getDashboardPathForRole(user.role)
                    : "/signup?role=student"
                }
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
              >
                {user ? "Open My Dashboard" : "Get Started for Free"}
                <ArrowRight size={17} />
              </Link>

              <button
                type="button"
                onClick={() => openQuickQuiz()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-slate-800"
              >
                <Play size={16} className="text-blue-600 dark:text-blue-400" />
                Try a Quick Quiz
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                No pressure. Just progress.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                10 subjects with Beginner & Advanced tiers
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroProductPreview />
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE QUICK QUIZ CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-violet-50/80 p-6 dark:border-blue-900/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Instant Guest Preview
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              Think you&apos;re quick? Put your knowledge to the test.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pick a subject, answer 3 curated questions, and see instant
              explanations—no account required.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuickQuiz()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            <Play size={16} />
            Launch 3-Question Preview
          </button>
        </div>
      </section>

      {/* 3. SUBJECT EXPLORATION SECTION */}
      <section
        id="subjects"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Explore Subjects
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Curated quizzes across 10 academic subjects
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              Question counts below reflect the actual questions currently
              available in the Shadjohn question bank.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter subjects by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject) => {
            const stats = subjectStatsMap.get(subject.name) ?? {
              total: 0,
              beginner: 0,
              advanced: 0,
            };

            return (
              <article
                key={subject.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${subject.badgeBg} ${subject.badgeText}`}
                    >
                      {subject.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {stats.total} questions
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-lg font-bold text-slate-900 dark:text-white">
                    {subject.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {subject.shortDescription}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>Beginner ({stats.beginner})</span>
                    <span>•</span>
                    <span>Advanced ({stats.advanced})</span>
                  </div>

                  {user?.role === "student" ? (
                    <Link
                      to={`/quiz-selection?subject=${encodeURIComponent(subject.name)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      Start Quiz <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openQuickQuiz(subject.name)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      Try Preview <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. WHY CHOOSE SHADJOHN */}
      <section
        id="features"
        className="border-y border-slate-100 bg-slate-50/70 py-16 dark:border-slate-900 dark:bg-slate-900/40 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Why Choose Shadjohn
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Built for genuine understanding, not guesswork
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              Every detail of the experience is crafted to help learners move
              from uncertainty to mastery.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: "Learn at your own pace",
                desc: "Choose your subject, start at Beginner or Advanced, and focus on the topics you need most.",
                tone: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
              },
              {
                icon: Brain,
                title: "Instant feedback & explanations",
                desc: "Understand every mistake right after assessment with clear explanations and practical study tips.",
                tone: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
              },
              {
                icon: BarChart3,
                title: "Track meaningful progress",
                desc: "Monitor average scores, pass rates, subject strengths, and recent performance charts over time.",
                tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
              },
              {
                icon: Clock,
                title: "Challenge your knowledge",
                desc: "Practice under realistic countdown timers, flag uncertain questions, and confirm before submitting.",
                tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
              },
              {
                icon: Trophy,
                title: "Learn through group collaboration",
                desc: "Join teacher classrooms with Group A and Group B teams for shared practice and optional competitions.",
                tone: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
              },
              {
                icon: Users,
                title: "Designed for teachers too",
                desc: "Create classrooms, organize students, add custom questions, publish assignments, and review results.",
                tone: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${feature.tone}`}
                >
                  <feature.icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            How It Works
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            From your first click to lasting mastery
          </h2>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const isSelected = activeStep === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {item.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
              Step {HOW_IT_WORKS_STEPS[activeStep].step}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
              {HOW_IT_WORKS_STEPS[activeStep].title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {HOW_IT_WORKS_STEPS[activeStep].detail}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={user ? "/quiz-selection" : "/signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {user ? "Go to Quiz Selection" : "Get Started Now"}
                <ArrowRight size={16} />
              </Link>
              <button
                type="button"
                onClick={() => openQuickQuiz()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Try Quick Quiz
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GAMIFICATION PREVIEW */}
      <section className="border-y border-slate-100 bg-slate-950 py-16 text-white dark:border-slate-900 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-300">
              <Zap size={13} />
              Learning That Rewards Consistency
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Motivating milestones tied to real study progress
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Every completed quiz, reviewed explanation, and personal best
              earns experience points locally—helping students build steady study
              habits without noisy distractions.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-2">
              {[
                {
                  icon: Flame,
                  title: "Real Activity Streaks",
                  desc: "Calculated strictly from your actual quiz dates.",
                },
                {
                  icon: Award,
                  title: "8 Meaningful Badges",
                  desc: "From First Steps to Perfect Mind and Challenge Ready.",
                },
                {
                  icon: Target,
                  title: "Weekly Study Goals",
                  desc: "Set your own weekly target and track completion.",
                },
                {
                  icon: Layers,
                  title: "5 Progression Tiers",
                  desc: "Advance from Curious Learner to Knowledge Champion.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
                >
                  <item.icon size={19} className="text-blue-400" />
                  <h3 className="mt-2.5 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Sample Progression Preview
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-white">
                    Rising Scholar
                  </h3>
                </div>
                <span className="rounded-full bg-blue-600/20 px-3 py-1 text-xs font-bold text-blue-300">
                  295 XP
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Progress to Confident Thinker</span>
                  <span>500 XP</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { name: "First Steps", xp: "+25 XP", earned: true },
                  { name: "Knowledge Explorer", xp: "+40 XP", earned: true },
                  { name: "Challenge Ready", xp: "+40 XP", earned: true },
                  { name: "Perfect Mind", xp: "+50 XP", earned: false },
                ].map((badge) => (
                  <div
                    key={badge.name}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                      badge.earned
                        ? "border-emerald-700/60 bg-emerald-950/30 text-emerald-200"
                        : "border-slate-800 bg-slate-950/50 text-slate-400"
                    }`}
                  >
                    <span className="font-semibold">{badge.name}</span>
                    <span className="font-bold">{badge.xp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. STUDENT & TEACHER EXPERIENCES */}
      <section
        id="experiences"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Two Dedicated Workspaces
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Tailored for students and teachers alike
          </h2>

          <div className="mt-6 inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAudienceTab("student")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                audienceTab === "student"
                  ? "bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <GraduationCap size={17} />
              For Students
            </button>
            <button
              type="button"
              onClick={() => setAudienceTab("teacher")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                audienceTab === "teacher"
                  ? "bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Users size={17} />
              For Teachers
            </button>
          </div>
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
          {audienceTab === "student" ? (
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Student Workspace
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  Turn curiosity into measurable confidence
                </h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    "Explore 10 subjects across Beginner & Advanced levels",
                    "Receive instant scores and question breakdowns",
                    "Review correct answers with Learn More guides",
                    "Track personal averages and subject performance",
                    "Earn achievements, XP, and weekly goal milestones",
                    "Join classroom Group A or Group B sessions",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/signup?role=student"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    Start as a Student
                    <ArrowRight size={16} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuickQuiz()}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Try a Sample Quiz
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6 dark:border-blue-900/40 dark:bg-blue-950/20 lg:col-span-5">
                <BookOpen
                  size={34}
                  className="text-blue-600 dark:text-blue-400"
                />
                <h4 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  Built for daily revision & exam prep
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Every attempt is stored locally under your profile so you can
                  revisit missed questions and measure improvement over time.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Teacher Workspace
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  Organize classrooms, groups, and assessments cleanly
                </h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    "Create and manage dedicated subject classrooms",
                    "Enroll students and share quick classroom invite codes",
                    "Assign students to Group A or Group B for class activities",
                    "Create custom questions with options, answers, and tips",
                    "Publish assessments and review performance summaries",
                    "Run optional Group A vs Group B competitions",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-600 dark:text-violet-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/signup?role=teacher"
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
                  >
                    Create Teacher Account
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    to="/classroom"
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Open Teacher Tools
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-6 dark:border-violet-900/40 dark:bg-violet-950/20 lg:col-span-5">
                <Users
                  size={34}
                  className="text-violet-600 dark:text-violet-400"
                />
                <h4 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  Flexible Group A & Group B structure
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Groups work for everyday classroom organization and study
                  activities—and whenever you want extra energy, launch an
                  optional group competition in one click.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. PRODUCT SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Inside the Platform
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Explore the actual interface before signing up
          </h2>
        </div>
        <ProductShowcase />
      </section>

      {/* 9. TRUST & CREDIBILITY COMMITMENTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <ShieldCheck size={15} />
              Our Product Commitments
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Thoughtfully engineered around clarity and honesty
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Meaningful Explanations",
                desc: "Every question includes an explanation—and curated study tips—so learners understand the reasoning behind answers.",
              },
              {
                title: "Honest Local Metrics",
                desc: "All dashboard charts, streaks, and scores come directly from your real completed quiz sessions.",
              },
              {
                title: "Accessible Across Devices",
                desc: "Built with keyboard navigation, semantic landmarks, focus-trapped modals, and responsive mobile layouts.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQ ACCORDION */}
      <section
        id="faq"
        className="mx-auto max-w-4xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8 sm:py-16"
      >
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Frequently Asked Questions
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Answers to common questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/60 sm:text-base"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your next breakthrough starts with one question.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-blue-100">
            Start building confidence, one quiz at a time.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={
                user ? getDashboardPathForRole(user.role) : "/signup?role=student"
              }
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-blue-50"
            >
              {user ? "Go to Dashboard" : "Get Started"}
              <ArrowRight size={17} />
            </Link>
            <button
              type="button"
              onClick={() => {
                document
                  .querySelector("#subjects")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              Explore Subjects
            </button>
          </div>
        </div>
      </section>

      <QuickQuizModal
        isOpen={quickQuizOpen}
        onClose={() => setQuickQuizOpen(false)}
        initialSubject={quickQuizSubject}
      />
    </main>
  );
};

export default HomePage;
