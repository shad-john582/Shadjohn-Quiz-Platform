import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  FileQuestion,
  LayoutDashboard,
  Users,
} from "lucide-react";

type ShowcaseTab = "quiz" | "dashboard" | "results" | "classroom";

const TABS: Array<{ id: ShowcaseTab; label: string }> = [
  { id: "quiz", label: "Quiz Workspace" },
  { id: "dashboard", label: "Student Dashboard" },
  { id: "results", label: "Answer Review" },
  { id: "classroom", label: "Teacher Classroom" },
];

export const ProductShowcase = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("quiz");

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div
        role="tablist"
        aria-label="Platform interface previews"
        className="flex flex-wrap justify-center gap-2 border-b border-slate-100 pb-5 dark:border-slate-800"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70 sm:p-6">
        {activeTab === "quiz" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Computer Science • Advanced
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Clock size={13} /> 09:12
                </span>
              </div>
              <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                What is the worst-case time complexity of Binary Search on a sorted array of n items?
              </h4>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {["O(1)", "O(log n)", "O(n)", "O(n log n)"].map((opt, i) => (
                  <div
                    key={opt}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                      i === 1
                        ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200"
                        : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <strong className="mr-2">{String.fromCharCode(65 + i)}.</strong>
                    {opt}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Question Navigator
              </p>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <div
                    key={num}
                    className={`flex h-9 items-center justify-center rounded-lg text-xs font-bold ${
                      num === 3
                        ? "bg-blue-600 text-white"
                        : num < 3
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {num}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Jump between questions, flag items to revisit, and confirm before submitting.
              </p>
            </div>
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Quizzes Attempted", value: "12", icon: FileQuestion },
                { label: "Average Score", value: "84%", icon: BarChart3 },
                { label: "Personal Best", value: "100%", icon: CheckCircle2 },
                { label: "Level", value: "Rising Scholar", icon: LayoutDashboard },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <stat.icon size={17} className="text-blue-600 dark:text-blue-400" />
                  <p className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Subject Mastery Snapshot (Sample View)
              </p>
              <div className="mt-3 space-y-2.5">
                {[
                  { subject: "Mathematics", pct: 90 },
                  { subject: "Chemistry", pct: 78 },
                  { subject: "Physics", pct: 68 },
                ].map((row) => (
                  <div key={row.subject} className="flex items-center gap-3">
                    <span className="w-28 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {row.subject}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs font-bold text-slate-900 dark:text-white">
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "results" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900/50 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Passed • 80%
                </span>
                <span className="text-xs text-slate-500">4 / 5 Correct</span>
              </div>
              <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                Instant Breakdown & Feedback
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                See exact counts for correct, incorrect, and unanswered questions alongside time spent and passing threshold.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Concept Explanation
              </span>
              <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                Why is Covalent Bonding the right answer?
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Covalent bonds form when non-metal atoms share pairs of valence electrons, unlike ionic bonds which transfer electrons.
              </p>
            </div>
          </div>
        )}

        {activeTab === "classroom" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-blue-200 bg-white p-5 dark:border-blue-900/50 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <strong className="flex items-center gap-2 text-sm text-slate-900 dark:text-white">
                  <Users size={16} className="text-blue-600" />
                  Group A
                </strong>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  Classroom Team
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Organize students into Group A for collaborative class activities, targeted assessments, or optional head-to-head challenges.
              </p>
            </div>
            <div className="rounded-xl border border-violet-200 bg-white p-5 dark:border-violet-900/50 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <strong className="flex items-center gap-2 text-sm text-slate-900 dark:text-white">
                  <Users size={16} className="text-violet-600" />
                  Group B
                </strong>
                <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                  Classroom Team
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Reassign students smoothly between groups, publish custom question sets, and review performance from one workspace.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
