import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Search,
  Sparkles,
} from "lucide-react";

import { SUBJECT_CATALOG } from "../data/subjects";
import {
  getPlatformSettings,
  getSubjectQuestionStats,
} from "../utils/platformData";
import { QuizInstructionsModal } from "../components/modals/QuizInstructionsModal";
import { EmptyState } from "../components/ui/EmptyState";
import { useToast } from "../context/ToastContext";
import type { Difficulty, SubjectCategory } from "../types/quiz";

const CATEGORIES: Array<"All" | SubjectCategory> = [
  "All",
  "STEM",
  "Languages & Humanities",
  "Social Sciences",
  "General",
];

const QuizSelection = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const settings = useMemo(() => getPlatformSettings(), []);
  const initialSubject = searchParams.get("subject") || "";
  const validInitial = SUBJECT_CATALOG.some(
    (s) => s.name.toLowerCase() === initialSubject.toLowerCase()
  )
    ? SUBJECT_CATALOG.find(
        (s) => s.name.toLowerCase() === initialSubject.toLowerCase()
      )?.name ?? ""
    : "";

  const [selectedSubject, setSelectedSubject] = useState(validInitial);
  const [selectedLevel, setSelectedLevel] = useState<Difficulty | "">("beginner");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | SubjectCategory>(
    "All"
  );
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const subjectStats = useMemo(() => {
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
    const q = searchQuery.trim().toLowerCase();
    return SUBJECT_CATALOG.filter((subj) => {
      const matchCategory =
        categoryFilter === "All" || subj.category === categoryFilter;
      const matchSearch =
        !q ||
        subj.name.toLowerCase().includes(q) ||
        subj.shortDescription.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [searchQuery, categoryFilter]);

  const selectedStats = selectedSubject
    ? subjectStats.get(selectedSubject)
    : undefined;

  const availableCountForChoice =
    selectedSubject && selectedLevel && selectedStats
      ? Math.min(10, selectedStats[selectedLevel])
      : 0;

  const handleReviewAndStart = () => {
    if (!selectedSubject || !selectedLevel) {
      showToast("Selection incomplete", {
        description: "Please choose both a subject and a difficulty level.",
        variant: "warning",
      });
      return;
    }

    if (availableCountForChoice === 0) {
      showToast("No questions available yet", {
        description: `There are currently no ${selectedLevel} questions for ${selectedSubject}. Try the other difficulty level.`,
        variant: "warning",
      });
      return;
    }

    setInstructionsOpen(true);
  };

  const handleLaunchQuiz = () => {
    setInstructionsOpen(false);
    navigate(
      `/take-quiz?subject=${encodeURIComponent(selectedSubject)}&level=${selectedLevel}`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Sparkles size={13} />
            Quiz Setup
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Choose Your Subject & Challenge Level
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Select any subject below, choose Beginner or Advanced, and review
            your quiz briefing before starting.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects..."
            aria-label="Search subjects"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const active = categoryFilter === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(category)}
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

      {/* Step 1: Subject Grid */}
      <section aria-labelledby="step-subject-heading" className="mb-10">
        <div className="mb-4 flex items-center gap-2">
          <BookOpen size={20} className="text-blue-600 dark:text-blue-400" />
          <h2
            id="step-subject-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            1. Choose a Subject
          </h2>
        </div>

        {filteredSubjects.length === 0 ? (
          <EmptyState
            icon={<Search size={26} />}
            title="No matching subjects found"
            description="Try clearing your search term or switching back to All categories."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("All");
                }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => {
              const stats = subjectStats.get(subject.name) ?? {
                total: 0,
                beginner: 0,
                advanced: 0,
              };
              const isSelected = selectedSubject === subject.name;

              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setSelectedSubject(subject.name)}
                  aria-pressed={isSelected}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/40"
                      : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${subject.badgeBg} ${subject.badgeText}`}
                      >
                        {subject.category}
                      </span>
                      {isSelected && (
                        <CheckCircle2
                          size={18}
                          className="text-blue-600 dark:text-blue-400"
                        />
                      )}
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {subject.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {subject.shortDescription}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span>
                      Beg: {stats.beginner} • Adv: {stats.advanced}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} /> {settings.defaultQuizMinutes || 10} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 2: Difficulty Selection */}
      <section aria-labelledby="step-level-heading" className="mb-10">
        <div className="mb-4 flex items-center gap-2">
          <Flame size={20} className="text-violet-600 dark:text-violet-400" />
          <h2
            id="step-level-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            2. Choose Your Learning Level
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              id: "beginner" as Difficulty,
              title: "Beginner",
              badge: "Foundations",
              desc: "Develop core understanding with clear, foundational questions and worked explanations.",
              accent: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300",
            },
            {
              id: "advanced" as Difficulty,
              title: "Advanced",
              badge: "Deep Mastery",
              desc: "Challenge yourself with multi-step reasoning, applied formulas, and deeper analysis.",
              accent: "text-violet-700 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-300",
            },
          ].map((lvl) => {
            const isSelected = selectedLevel === lvl.id;
            const count = selectedStats ? selectedStats[lvl.id] : null;

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedLevel(lvl.id)}
                aria-pressed={isSelected}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/40"
                    : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${lvl.accent}`}>
                    {lvl.badge}
                  </span>
                  {count !== null && (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {count} questions available
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {lvl.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {lvl.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Action Bar */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Selected Quiz Summary
          </p>
          <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {selectedSubject
              ? `${selectedSubject} (${selectedLevel || "Choose level"})`
              : "Select a subject above to continue"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReviewAndStart}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
        >
          Review Briefing & Start
          <ArrowRight size={17} />
        </button>
      </div>

      <QuizInstructionsModal
        isOpen={instructionsOpen}
        onClose={() => setInstructionsOpen(false)}
        onStart={handleLaunchQuiz}
        subject={selectedSubject}
        difficulty={(selectedLevel || "beginner") as Difficulty}
        questionCount={availableCountForChoice}
        durationMinutes={settings.defaultQuizMinutes || 10}
        passThreshold={settings.passThreshold}
      />
    </div>
  );
};

export default QuizSelection;
