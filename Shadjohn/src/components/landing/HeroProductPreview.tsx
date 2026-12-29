import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
} from "lucide-react";

const DEMO_QUESTION = {
  subject: "Physics",
  topic: "Mechanics",
  difficulty: "Beginner",
  prompt: "If a car travels 120 km in 2 hours, what is its average speed?",
  options: ["40 km/h", "60 km/h", "80 km/h", "240 km/h"],
  correctIndex: 1,
  explanation: "Average speed = 120 km ÷ 2 h = 60 km/h.",
};

export const HeroProductPreview = () => {
  const [selectedIdx, setSelectedIdx] = useState<number>(1);
  const isCorrect = selectedIdx === DEMO_QUESTION.correctIndex;

  return (
    <div className="relative mx-auto w-full max-w-lg py-6 sm:pb-12 sm:pt-12">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-blue-500/15 via-violet-500/10 to-sky-400/15 blur-2xl"
      />

      {/* Floating Score Card (Top Right - cleared above card header) */}
      <div className="animate-float-slow relative z-20 mb-3 ml-auto w-fit rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95 sm:absolute sm:-right-3 sm:top-0 sm:mb-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recent Accuracy
            </p>
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              85% <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">+12%</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Central Interactive Quiz Card */}
      <div className="relative z-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              {DEMO_QUESTION.subject}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {DEMO_QUESTION.difficulty}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Clock size={13} />
            08:45
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Question 3 of 5</span>
            <span>Interactive Sample</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-500" />
          </div>
        </div>

        <h3 className="mt-4 text-base font-bold leading-snug text-slate-900 dark:text-white">
          {DEMO_QUESTION.prompt}
        </h3>

        <div className="mt-3.5 space-y-2">
          {DEMO_QUESTION.options.map((option, idx) => {
            const isPicked = selectedIdx === idx;
            const isRight = idx === DEMO_QUESTION.correctIndex;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  isPicked && isRight
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200"
                    : isPicked
                      ? "border-red-400 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/40 dark:text-red-200"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-xs font-bold text-slate-700 shadow-2xs dark:bg-slate-700 dark:text-slate-200">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </span>
                {isPicked && isRight && (
                  <CheckCircle2
                    size={16}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div
          className={`mt-3.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
            isCorrect
              ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <strong>{isCorrect ? "Spot on!" : "Try again:"}</strong>{" "}
          {DEMO_QUESTION.explanation}
        </div>
      </div>

      {/* Floating Streak + Achievement Cards (Bottom Left) */}
      <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-0">
        <div className="animate-float-delayed z-20 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95 sm:absolute sm:-bottom-4 sm:-left-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Flame size={19} />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Study Habit
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Weekly Goal 4/5
              </p>
            </div>
          </div>
        </div>

        <div className="z-20 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95 sm:absolute sm:-bottom-3 sm:right-2">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-violet-600 dark:text-violet-400" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Badge: Knowledge Explorer
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
