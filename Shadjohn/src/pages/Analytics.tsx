import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3, Award, Target, TrendingUp } from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getQuizHistory } from "../utils/quizHistory";
import {
  getCompletedMaterialIds,
  getLearningMaterials,
} from "../utils/platformData";
import { EmptyState } from "../components/ui/EmptyState";

const Analytics = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const history = getQuizHistory(user?.id);
  const materials = getLearningMaterials();
  const completedMaterials = getCompletedMaterialIds(user?.id);

  const totalAttempts = history.length;
  const passedAttempts = history.filter((a) => a.passed).length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          history.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts
        )
      : 0;
  const bestScore =
    totalAttempts > 0 ? Math.max(...history.map((a) => a.percentage)) : 0;

  const subjectMap = new Map<string, { sum: number; count: number }>();
  history.forEach((attempt) => {
    const baseSubject = attempt.subject.split(" (")[0].trim();
    const existing = subjectMap.get(baseSubject) ?? { sum: 0, count: 0 };
    subjectMap.set(baseSubject, {
      sum: existing.sum + attempt.percentage,
      count: existing.count + 1,
    });
  });

  const subjectChartData = Array.from(subjectMap.entries()).map(
    ([subject, data]) => ({
      subject,
      average: Math.round(data.sum / data.count),
      attempts: data.count,
    })
  );

  const trendData = [...history]
    .slice(0, 10)
    .reverse()
    .map((attempt, index) => ({
      name: `#${index + 1} ${attempt.subject.slice(0, 8)}`,
      score: attempt.percentage,
    }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Learning Performance Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your quiz progression, subject mastery, and study milestones.
          </p>
        </div>

        <button
          type="button"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          onClick={() => navigate("/quiz-selection")}
        >
          Take a New Quiz
        </button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <BarChart3 size={20} className="text-blue-600 dark:text-blue-400" />
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalAttempts}
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quizzes Completed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Target size={20} className="text-violet-600 dark:text-violet-400" />
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            {averageScore}%
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Score
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Award size={20} className="text-amber-600 dark:text-amber-400" />
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            {bestScore}%
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Personal Best
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <TrendingUp size={20} className="text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            {passedAttempts}/{totalAttempts || 0}
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Passed • {completedMaterials.length}/{materials.length} Guides Read
          </p>
        </div>
      </div>

      {totalAttempts === 0 ? (
        <EmptyState
          icon={<BarChart3 size={28} />}
          title="No Quiz Data Yet"
          description="Complete at least one quiz to unlock subject comparison charts and score trend analytics."
          action={
            <button
              type="button"
              onClick={() => navigate("/quiz-selection")}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Start Your First Quiz
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
              Score Trend (Recent Attempts)
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#2563eb"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
              Average Score by Subject
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={subjectChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
