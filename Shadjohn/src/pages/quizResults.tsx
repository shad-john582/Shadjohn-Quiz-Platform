import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getPlatformSettings } from "../utils/platformData";
import { getDashboardPathForRole } from "../components/ProtectedRoute";
import { markAnswerReviewed } from "../data/achievements";
import { AchievementModal } from "../components/modals/AchievementModal";
import {
  LearnMoreModal,
  type LearnMoreTopicData,
} from "../components/modals/LearnMoreModal";
import type { AchievementDefinition, Question } from "../types/quiz";

interface QuizResultState {
  subject: string;
  level: string;
  passed?: boolean;
  date?: string;
  timeSpentSeconds?: number;
  questions: Array<
    Pick<Question, "question" | "options" | "correctAnswer" | "explanation"> & {
      topic?: string;
      learningTip?: string;
    }
  >;
  answers: Record<number, number>;
  newlyUnlockedAchievements?: AchievementDefinition[];
}

const formatElapsed = (seconds?: number): string => {
  if (!seconds || seconds <= 0) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
};

const getRuleBasedFeedback = (percentage: number, passed: boolean): string => {
  if (percentage === 100) {
    return "Outstanding accuracy. You answered every question correctly.";
  }
  if (percentage >= 80) {
    return "Strong understanding. Review any remaining explanations to lock in full mastery.";
  }
  if (passed) {
    return "Good work passing this quiz. Revisit the questions you missed to raise your score even further.";
  }
  return "Progress is still progress. Review the explanations below, explore Learn More guides, and try again when ready.";
};

const QuizResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const result = location.state as QuizResultState | null;
  const passThreshold = getPlatformSettings().passThreshold;

  const [achievementModalOpen, setAchievementModalOpen] = useState(
    Boolean(
      result?.newlyUnlockedAchievements &&
        result.newlyUnlockedAchievements.length > 0
    )
  );
  const [expandedExplanations, setExpandedExplanations] = useState<
    Record<number, boolean>
  >({});
  const [learnMoreData, setLearnMoreData] = useState<LearnMoreTopicData | null>(
    null
  );

  if (!result || !result.questions || !result.answers) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            No quiz results found
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Complete a quiz or open an earlier session from Quiz History to
            review your answers.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/quiz-selection")}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Start a Quiz
            </button>
            <button
              type="button"
              onClick={() => navigate("/quiz-history")}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              View Quiz History
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { subject, level, questions, answers, timeSpentSeconds, date } = result;

  const total = questions.length;
  const correctCount = questions.filter(
    (q, index) => answers[index] === q.correctAnswer
  ).length;
  const unansweredCount = questions.filter(
    (_, index) => answers[index] === undefined
  ).length;
  const incorrectCount = total - correctCount - unansweredCount;

  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed =
    typeof result.passed === "boolean"
      ? result.passed
      : percentage >= passThreshold;

  const circleRadius = 48;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circleCircumference - (percentage / 100) * circleCircumference;

  const toggleExplanation = (idx: number) => {
    setExpandedExplanations((prev) => ({ ...prev, [idx]: !prev[idx] }));
    markAnswerReviewed(user?.id);
  };

  const openLearnMore = (
    q: QuizResultState["questions"][number]
  ) => {
    markAnswerReviewed(user?.id);
    setLearnMoreData({
      subject,
      topic: q.topic,
      question: q.question,
      correctAnswerText: `${String.fromCharCode(65 + q.correctAnswer)}. ${
        q.options[q.correctAnswer] ?? ""
      }`,
      explanation: q.explanation,
      learningTip: q.learningTip,
    });
  };

  const dashboardPath = user ? getDashboardPathForRole(user.role) : "/";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Results Header & Visual Ring */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <div className="text-center md:text-left">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                passed
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              <Trophy size={13} />
              {passed ? "Passed" : "Needs More Practice"}
            </span>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {subject} Quiz Complete
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Difficulty: <strong className="capitalize">{level}</strong> • Pass
              mark: {passThreshold}% •{" "}
              {date ? new Date(date).toLocaleDateString() : "Today"}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {getRuleBasedFeedback(percentage, passed)}
            </p>
          </div>

          {/* Dynamic Circular Score Indicator */}
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={circleRadius}
                strokeWidth="10"
                className="fill-none stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="60"
                cy="60"
                r={circleRadius}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circleCircumference}
                strokeDashoffset={strokeDashoffset}
                className={`fill-none transition-all duration-700 ${
                  passed ? "stroke-emerald-500" : "stroke-blue-600"
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {percentage}%
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {correctCount}/{total}
              </span>
            </div>
          </div>
        </div>

        {/* Performance Breakdown Metrics */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Correct
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-950 dark:text-emerald-100">
              {correctCount}
            </p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/50 dark:bg-red-950/30">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Incorrect
            </p>
            <p className="mt-1 text-2xl font-extrabold text-red-950 dark:text-red-100">
              {incorrectCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Unanswered
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {unansweredCount}
            </p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
            <p className="flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <Clock size={13} /> Time Spent
            </p>
            <p className="mt-1 text-2xl font-extrabold text-blue-950 dark:text-blue-100">
              {formatElapsed(timeSpentSeconds)}
            </p>
          </div>
        </div>

        {/* Segmented Performance Bar */}
        {total > 0 && (
          <div className="mt-5">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                style={{ width: `${(correctCount / total) * 100}%` }}
                className="bg-emerald-500"
                title={`Correct: ${correctCount}`}
              />
              <div
                style={{ width: `${(incorrectCount / total) * 100}%` }}
                className="bg-red-500"
                title={`Incorrect: ${incorrectCount}`}
              />
              <div
                style={{ width: `${(unansweredCount / total) * 100}%` }}
                className="bg-slate-300 dark:bg-slate-600"
                title={`Unanswered: ${unansweredCount}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="my-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate("/quiz-history")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileText size={16} />
            View Quiz History
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigate(
                `/take-quiz?subject=${encodeURIComponent(subject)}&level=${encodeURIComponent(level)}`
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
          >
            <RotateCcw size={16} />
            Retry Quiz
          </button>
          <button
            type="button"
            onClick={() => navigate("/quiz-selection")}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Take Another Quiz
          </button>
        </div>
      </div>

      {/* Answer Review & Learning Experience */}
      <section aria-labelledby="answer-review-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="answer-review-heading"
            className="text-xl font-extrabold text-slate-900 dark:text-white"
          >
            Answer Review & Explanations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click &ldquo;Learn More&rdquo; on any question for a focused concept
            breakdown.
          </p>
        </div>

        {questions.map((question, index) => {
          const selectedAnswer = answers[index];
          const isUnanswered = selectedAnswer === undefined;
          const isCorrect = selectedAnswer === question.correctAnswer;
          const isExpanded =
            expandedExplanations[index] ?? (!isCorrect || isUnanswered);

          return (
            <article
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Question {index + 1}
                    {question.topic ? ` • ${question.topic}` : ""}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                    {question.question}
                  </h3>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    isCorrect
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : isUnanswered
                        ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 size={14} /> Correct
                    </>
                  ) : isUnanswered ? (
                    <>
                      <HelpCircle size={14} /> Unanswered
                    </>
                  ) : (
                    <>
                      <XCircle size={14} /> Incorrect
                    </>
                  )}
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm dark:border-slate-800 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Your Answer
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {isUnanswered
                      ? "Not answered"
                      : `${String.fromCharCode(65 + selectedAnswer)}. ${
                          question.options[selectedAnswer]
                        }`}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Correct Answer
                  </span>
                  <p className="mt-0.5 font-semibold text-emerald-950 dark:text-emerald-100">
                    {String.fromCharCode(65 + question.correctAnswer)}.{" "}
                    {question.options[question.correctAnswer]}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleExplanation(index)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                  {isExpanded ? "Hide Explanation" : "View Explanation"}
                </button>

                <button
                  type="button"
                  onClick={() => openLearnMore(question)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-950"
                >
                  <Sparkles size={14} />
                  Want to Learn More?
                </button>
              </div>

              {isExpanded && (
                <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-sm text-slate-700 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Explanation
                  </p>
                  <p className="mt-1 leading-relaxed">{question.explanation}</p>
                  {question.learningTip && (
                    <p className="mt-2 text-xs font-medium text-blue-700 dark:text-blue-300">
                      Tip: {question.learningTip}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      <AchievementModal
        isOpen={achievementModalOpen}
        onClose={() => setAchievementModalOpen(false)}
        achievements={result.newlyUnlockedAchievements ?? []}
      />

      <LearnMoreModal
        isOpen={learnMoreData !== null}
        onClose={() => setLearnMoreData(null)}
        data={learnMoreData}
      />
    </div>
  );
};

export default QuizResults;
