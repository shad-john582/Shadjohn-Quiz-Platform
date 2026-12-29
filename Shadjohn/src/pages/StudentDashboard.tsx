import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  Flame,
  Lock,
  Radio,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import { getQuizHistory } from "../utils/quizHistory";
import {
  findStudentInClassroom,
  getClassrooms,
} from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";
import {
  getAssignments,
  getCompletedMaterialIds,
  getLearningMaterials,
} from "../utils/platformData";
import {
  ACHIEVEMENTS,
  evaluateGamification,
  setWeeklyLearningGoal,
} from "../data/achievements";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/modals/Modal";
import {
  getUserScopedKey,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "../constants/storageKeys";

const getTimeGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const history = useMemo(() => getQuizHistory(user?.id), [user?.id]);
  const materials = useMemo(() => getLearningMaterials(), []);
  const completedMaterials = useMemo(
    () => getCompletedMaterialIds(user?.id),
    [user?.id]
  );
  const assignments = useMemo(() => getAssignments(), []);

  const [goalRefreshTick, setGoalRefreshTick] = useState(0);
  const gamification = useMemo(() => {
    void goalRefreshTick;
    return evaluateGamification(
      history,
      completedMaterials.length,
      user?.id
    ).profile;
  }, [history, completedMaterials.length, user?.id, goalRefreshTick]);

  const onboardingKey = getUserScopedKey(STORAGE_KEYS.ONBOARDING_SEEN, user?.id);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => {
    if (!user?.id) return false;
    const seen = safeReadStorage<boolean>(onboardingKey, false);
    return !seen && history.length === 0;
  });

  const dismissOnboarding = () => {
    safeWriteStorage(onboardingKey, true);
    setOnboardingOpen(false);
  };

  const totalQuizzes = history.length;
  const passedQuizzes = history.filter((attempt) => attempt.passed).length;
  const failedQuizzes = totalQuizzes - passedQuizzes;
  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          history.reduce((sum, attempt) => sum + attempt.percentage, 0) /
            totalQuizzes
        )
      : 0;
  const personalBest =
    totalQuizzes > 0 ? Math.max(...history.map((a) => a.percentage)) : 0;

  const totalAnswered = history.reduce((sum, a) => sum + a.totalQuestions, 0);
  const totalCorrect = history.reduce((sum, a) => sum + a.score, 0);
  const correctRate =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const classrooms = getClassrooms();
  const enrolledClassrooms = classrooms.filter((classroom) =>
    Boolean(findStudentInClassroom(classroom, user?.email, user?.name))
  );
  const competitions = getCompetitions();
  const liveCompetitionsCount = competitions.filter(
    (c) =>
      (c.status === "countdown" || c.status === "active") &&
      enrolledClassrooms.some((cls) => cls.id === c.classroomId)
  ).length;

  // Subject breakdown from real completed sessions
  const subjectStats = useMemo(() => {
    const map = new Map<string, { sum: number; count: number; best: number }>();
    for (const item of history) {
      const baseSubject = item.subject.split(" (")[0].trim();
      const prev = map.get(baseSubject) ?? { sum: 0, count: 0, best: 0 };
      map.set(baseSubject, {
        sum: prev.sum + item.percentage,
        count: prev.count + 1,
        best: Math.max(prev.best, item.percentage),
      });
    }
    return Array.from(map.entries())
      .map(([subject, data]) => ({
        subject,
        average: Math.round(data.sum / data.count),
        attempts: data.count,
        best: data.best,
      }))
      .sort((a, b) => b.average - a.average);
  }, [history]);

  // Performance chart data (chronological up to last 10 sessions)
  const chartData = useMemo(() => {
    return [...history]
      .slice(0, 10)
      .reverse()
      .map((attempt, idx) => ({
        label: new Date(attempt.date).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        session: `#${idx + 1} ${attempt.subject}`,
        score: attempt.percentage,
      }));
  }, [history]);

  // Rule-based next step recommendation
  const recommendation = useMemo(() => {
    if (history.length === 0) {
      return {
        title: "Take your first quiz",
        detail:
          "Start with a Beginner quiz in Mathematics or Physics to establish your baseline score.",
        ctaLabel: "Choose a Subject",
        ctaPath: "/quiz-selection",
      };
    }

    const weakestSubject = [...subjectStats].sort(
      (a, b) => a.average - b.average
    )[0];

    if (weakestSubject && weakestSubject.average < 70) {
      return {
        title: `Strengthen ${weakestSubject.subject}`,
        detail: `Your current average in ${weakestSubject.subject} is ${weakestSubject.average}%. Review missed answers in Quiz History or practise a Beginner set.`,
        ctaLabel: `Practise ${weakestSubject.subject}`,
        ctaPath: `/quiz-selection?subject=${encodeURIComponent(weakestSubject.subject)}`,
      };
    }

    const latest = history[0];
    if (latest && latest.level === "beginner" && latest.percentage >= 80) {
      return {
        title: `Step up to Advanced ${latest.subject}`,
        detail: `You scored ${latest.percentage}% in Beginner ${latest.subject}. Try the Advanced tier for a deeper challenge.`,
        ctaLabel: "Try Advanced Quiz",
        ctaPath: `/quiz-selection?subject=${encodeURIComponent(latest.subject)}`,
      };
    }

    return {
      title: "Explore a new subject",
      detail: `You are averaging ${averageScore}% across ${subjectStats.length} ${
        subjectStats.length === 1 ? "subject" : "subjects"
      }. Try another topic to broaden your knowledge.`,
      ctaLabel: "Explore Subjects",
      ctaPath: "/quiz-selection",
    };
  }, [history, subjectStats, averageScore]);

  const handleGoalChange = (delta: number) => {
    const next = setWeeklyLearningGoal(
      gamification.weeklyGoal + delta,
      user?.id
    );
    setGoalRefreshTick((t) => t + 1);
    showToast("Weekly goal updated", {
      description: `Target set to ${next} ${next === 1 ? "quiz" : "quizzes"} per week.`,
      variant: "info",
    });
  };

  const weeklyPct = Math.min(
    100,
    Math.round((gamification.weeklyCompleted / gamification.weeklyGoal) * 100)
  );

  return (
    <DashboardLayout
      title="Student Learning Workspace"
      role="student"
      subtitle={`${getTimeGreeting()}, ${user?.name ?? "Learner"}. Ready to make today count?`}
    >
      {/* Welcome & Quick Actions */}
      <div className="mb-7 flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 p-6 text-white shadow-md lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
            <Sparkles size={13} />
            {gamification.level.name} • {gamification.xp} XP
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight">
            {getTimeGreeting()}, {user?.name?.split(" ")[0] ?? "Learner"}.
          </h2>
          <p className="mt-1 max-w-xl text-sm text-blue-100">
            {totalQuizzes === 0
              ? "Every expert starts somewhere. Take your first quiz to begin tracking your progress."
              : `You have completed ${totalQuizzes} ${
                  totalQuizzes === 1 ? "quiz" : "quizzes"
                } with an average score of ${averageScore}%.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/quiz-selection"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-800 shadow-xs transition-transform hover:-translate-y-0.5 hover:bg-blue-50"
          >
            Start a Quiz
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/quiz-history"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            Review Results
          </Link>
          <Link
            to="/join-classroom"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            <Radio size={15} />
            Classroom Wall
            {liveCompetitionsCount > 0 ? ` (${liveCompetitionsCount} Live)` : ""}
          </Link>
        </div>
      </div>

      {/* Performance Overview KPI Cards */}
      <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-6">
        {[
          {
            label: "Quizzes Taken",
            value: String(totalQuizzes),
            sub: `${passedQuizzes} passed • ${failedQuizzes} failed`,
            icon: BookOpen,
            tone: "text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
          },
          {
            label: "Average Score",
            value: `${averageScore}%`,
            sub: "Across completed quizzes",
            icon: Target,
            tone: "text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400",
          },
          {
            label: "Answer Accuracy",
            value: `${correctRate}%`,
            sub: `${totalCorrect}/${totalAnswered || 0} correct`,
            icon: CheckCircle2,
            tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
          },
          {
            label: "Personal Best",
            value: `${personalBest}%`,
            sub: "Highest session score",
            icon: Trophy,
            tone: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
          },
          {
            label: "Active Streak",
            value: `${gamification.streakDays}d`,
            sub: "Consecutive active days",
            icon: Flame,
            tone: "text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-400",
          },
          {
            label: "Study Guides",
            value: `${completedMaterials.length}/${materials.length}`,
            sub: "Materials marked read",
            icon: TrendingUp,
            tone: "text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}
            >
              <card.icon size={18} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {card.value}
            </p>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {card.label}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Recommended Next Step + Weekly Goal */}
      <div className="mb-7 grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/50 dark:bg-blue-950/30 lg:col-span-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Compass size={22} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                Recommended Next Step
              </span>
              <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {recommendation.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {recommendation.detail}
              </p>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Link
              to={recommendation.ctaPath}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              {recommendation.ctaLabel}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Weekly Learning Goal
              </span>
              <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {gamification.weeklyCompleted} / {gamification.weeklyGoal}{" "}
                quizzes this week
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease weekly goal"
                onClick={() => handleGoalChange(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                -
              </button>
              <button
                type="button"
                aria-label="Increase weekly goal"
                onClick={() => handleGoalChange(1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${weeklyPct}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Level: <strong className="text-slate-800 dark:text-slate-200">{gamification.level.name}</strong>
            </span>
            <span>
              {gamification.nextLevelName
                ? `${gamification.progressToNextLevel}% to ${gamification.nextLevelName}`
                : "Top Level Reached"}
            </span>
          </div>
        </div>
      </div>

      {/* Performance Chart + Subject Performance */}
      <div className="mb-7 grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Performance Over Time
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your recent quiz percentages (0% – 100%)
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              Full Analytics
            </Link>
          </div>

          {chartData.length === 0 ? (
            <EmptyState
              icon={<TrendingUp size={24} />}
              title="Every expert starts somewhere."
              description="Take your first quiz to see your score trend chart come alive."
              action={
                <Link
                  to="/quiz-selection"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Start First Quiz <ArrowRight size={14} />
                </Link>
              }
            />
          ) : (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(value) => [`${value ?? 0}%`, "Score"]}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.session ?? ""
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      fill="url(#scoreFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="sr-only">
                Average score across {totalQuizzes} attempts is {averageScore}%.
              </p>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Subject Mastery Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Strongest subjects and areas for extra practice
          </p>

          {subjectStats.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Complete quizzes in different subjects to compare your subject
              averages here.
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {subjectStats.slice(0, 5).map((row) => (
                <div key={row.subject}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {row.subject}
                    </span>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {row.average}% avg ({row.attempts}{" "}
                      {row.attempts === 1 ? "attempt" : "attempts"})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        row.average >= 70
                          ? "bg-emerald-500"
                          : row.average >= 50
                            ? "bg-blue-600"
                            : "bg-amber-500"
                      }`}
                      style={{ width: `${row.average}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity + Achievements */}
      <div className="mb-7 grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Quiz Activity
            </h3>
            <Link
              to="/quiz-history"
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              View All
            </Link>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No completed quizzes yet. Your recent sessions will appear here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 5).map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {attempt.subject}
                    </p>
                    <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {attempt.level} •{" "}
                      {new Date(attempt.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {attempt.percentage}%
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        attempt.passed
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                      }`}
                    >
                      {attempt.passed ? "Passed" : "Review"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Achievements ({gamification.unlockedIds.length}/
              {ACHIEVEMENTS.length})
            </h3>
            <Link
              to="/profile"
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              Profile & Badges
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((badge) => {
              const unlocked = gamification.unlockedIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 ${
                    unlocked
                      ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                      : "border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-800/30"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      unlocked
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                    }`}
                  >
                    {unlocked ? <Award size={16} /> : <Lock size={15} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {badge.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Classroom & Assignments */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Classroom & Group Wall
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {enrolledClassrooms.length > 0
              ? `You are enrolled in ${enrolledClassrooms.length} ${
                  enrolledClassrooms.length === 1 ? "classroom" : "classrooms"
                }. Enter your classroom wall to view Group A & Group B members and activities.`
              : "Have an invite code from your teacher? Join your classroom to collaborate with your group."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/join-classroom"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              <Radio size={15} /> Open Classroom Wall
            </Link>
            <Link
              to="/classroom-history"
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Classroom Quiz History
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Teacher Assignments ({assignments.length})
            </h3>
            <Link
              to="/materials"
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              Study Materials
            </Link>
          </div>
          {assignments.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No active assignments right now.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {assignments.slice(0, 2).map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <ClipboardList size={14} className="text-blue-600" />
                      {assignment.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {assignment.subject} ({assignment.level}) • Target{" "}
                      {assignment.targetScore}% • Due {assignment.dueDate}
                    </p>
                  </div>
                  <Link
                    to={`/quiz-selection?subject=${encodeURIComponent(assignment.subject)}`}
                    className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Start
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Optional First-Time Onboarding Modal */}
      <Modal
        isOpen={onboardingOpen}
        onClose={dismissOnboarding}
        size="md"
        title="Welcome to Shadjohn Quiz Platform"
        description="Here is a quick overview of what you can do from your student workspace."
        footer={
          <>
            <button
              type="button"
              onClick={dismissOnboarding}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Explore Dashboard
            </button>
            <Link
              to="/quiz-selection"
              onClick={dismissOnboarding}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Take First Quiz <ArrowRight size={15} />
            </Link>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white">
              1. Practise Across 10 Subjects
            </strong>
            <p className="mt-1 text-xs">
              Choose Beginner or Advanced difficulty, answer under a live timer,
              and review explanations right after submitting.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white">
              2. Track Real Progress & Goals
            </strong>
            <p className="mt-1 text-xs">
              Every completed quiz updates your score trend chart, subject
              averages, weekly goal, and XP level automatically.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white">
              3. Join Your Teacher&apos;s Classroom
            </strong>
            <p className="mt-1 text-xs">
              Use Classroom Wall to join with an invite code and see Group A &
              Group B activities.
            </p>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default StudentDashboard;
