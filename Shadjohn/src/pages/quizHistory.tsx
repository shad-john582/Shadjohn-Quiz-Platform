import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import {
  clearQuizHistory,
  getQuizHistory,
  type QuizAttempt,
} from "../utils/quizHistory";
import { markAnswerReviewed } from "../data/achievements";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import {
  LearnMoreModal,
  type LearnMoreTopicData,
} from "../components/modals/LearnMoreModal";
import { EmptyState } from "../components/ui/EmptyState";

const QuizHistory = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [history, setHistory] = useState<QuizAttempt[]>(() =>
    getQuizHistory(user?.id)
  );
  const [statusFilter, setStatusFilter] = useState<"all" | "passed" | "failed">(
    "all"
  );
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"recent" | "highest" | "lowest">(
    "recent"
  );

  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(
    null
  );
  const [showAllQuestionsMap, setShowAllQuestionsMap] = useState<
    Record<string, boolean>
  >({});
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [learnMoreData, setLearnMoreData] = useState<LearnMoreTopicData | null>(
    null
  );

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

  const uniqueSubjects = useMemo(() => {
    const set = new Set(history.map((a) => a.subject));
    return Array.from(set).sort();
  }, [history]);

  const filteredHistory = useMemo(() => {
    const list = history.filter((attempt) => {
      if (statusFilter === "passed" && !attempt.passed) return false;
      if (statusFilter === "failed" && attempt.passed) return false;
      if (subjectFilter !== "All" && attempt.subject !== subjectFilter) {
        return false;
      }
      if (
        levelFilter !== "All" &&
        attempt.level.toLowerCase() !== levelFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "highest") return b.percentage - a.percentage;
      if (sortBy === "lowest") return a.percentage - b.percentage;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [history, statusFilter, subjectFilter, levelFilter, sortBy]);

  const toggleRevealAttempt = (attemptId: string) => {
    setExpandedAttemptId((prev) => (prev === attemptId ? null : attemptId));
  };

  const handleLearnMore = (
    subject: string,
    questionItem: QuizAttempt["questions"][number]
  ) => {
    markAnswerReviewed(user?.id);
    setLearnMoreData({
      subject,
      topic: questionItem.topic,
      question: questionItem.question,
      correctAnswerText: `${String.fromCharCode(
        65 + questionItem.correctAnswer
      )}. ${questionItem.options[questionItem.correctAnswer] ?? ""}`,
      explanation: questionItem.explanation,
      learningTip: questionItem.learningTip,
    });
  };

  const handleClearHistory = () => {
    clearQuizHistory(user?.id);
    setHistory([]);
    setExpandedAttemptId(null);
    setClearModalOpen(false);
    showToast("Quiz history cleared", {
      description: "Your saved quiz history has been removed from this browser.",
      variant: "info",
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Quiz History
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Review past sessions, reveal correct answers and explanations, and
            track improvement over time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/quiz-selection")}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Take a New Quiz
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setClearModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400"
            >
              <Trash2 size={15} />
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Quizzes", value: String(totalQuizzes), icon: BookOpen },
          { label: "Passed", value: String(passedQuizzes), icon: CheckCircle2 },
          { label: "Failed", value: String(failedQuizzes), icon: XCircle },
          { label: "Average Score", value: `${averageScore}%`, icon: Sparkles },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <stat.icon size={20} className="text-blue-600 dark:text-blue-400" />
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stat.value}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Sorting */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {(["all", "passed", "failed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition-colors ${
                statusFilter === status
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {status} (
              {status === "all"
                ? totalQuizzes
                : status === "passed"
                  ? passedQuizzes
                  : failedQuizzes}
              )
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="All">All Subjects</option>
            {uniqueSubjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="All">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Sort attempts"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "recent" | "highest" | "lowest")
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="recent">Most Recent</option>
            <option value="highest">Highest Score</option>
            <option value="lowest">Lowest Score</option>
          </select>
        </div>
      </div>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={28} />}
          title={
            history.length === 0
              ? "No quiz history yet"
              : "No attempts match your filters"
          }
          description={
            history.length === 0
              ? "Complete your first quiz to start building a personal record of your scores and explanations."
              : "Adjust the status, subject, or difficulty filter above to see your attempts."
          }
          action={
            history.length === 0 ? (
              <button
                type="button"
                onClick={() => navigate("/quiz-selection")}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Take a Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setSubjectFilter("All");
                  setLevelFilter("All");
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Filters
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((attempt) => {
            const isExpanded = expandedAttemptId === attempt.id;
            const failedQuestions = attempt.questions
              .map((question, index) => ({
                question,
                index,
                selectedAnswer: attempt.answers[index],
                isCorrect: attempt.answers[index] === question.correctAnswer,
              }))
              .filter((item) => !item.isCorrect);

            const showAll =
              Boolean(showAllQuestionsMap[attempt.id]) ||
              failedQuestions.length === 0;

            const questionsToDisplay = showAll
              ? attempt.questions.map((question, index) => ({
                  question,
                  index,
                  selectedAnswer: attempt.answers[index],
                  isCorrect: attempt.answers[index] === question.correctAnswer,
                }))
              : failedQuestions;

            return (
              <div
                key={attempt.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {attempt.subject}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {attempt.level}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Completed on{" "}
                      {new Date(attempt.date).toLocaleDateString()} at{" "}
                      {new Date(attempt.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {attempt.percentage}%
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {attempt.score}/{attempt.totalQuestions} correct
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        attempt.passed
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                      }`}
                    >
                      {attempt.passed ? "Passed" : "Failed"}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleRevealAttempt(attempt.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {isExpanded ? (
                        <>
                          <EyeOff size={15} /> Hide Details
                        </>
                      ) : (
                        <>
                          <Eye size={15} /> View Details
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-sm text-slate-900 dark:text-white">
                        {failedQuestions.length > 0 && !showAll
                          ? `Questions Missed (${failedQuestions.length})`
                          : `All Questions (${attempt.questions.length})`}
                      </strong>

                      {failedQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowAllQuestionsMap((prev) => ({
                              ...prev,
                              [attempt.id]: !prev[attempt.id],
                            }))
                          }
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {showAll
                            ? `Show Only Missed (${failedQuestions.length})`
                            : `Show All (${attempt.questions.length})`}
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {questionsToDisplay.map((item) => (
                        <div
                          key={item.index}
                          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              Q{item.index + 1}. {item.question.question}
                            </h4>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                item.isCorrect
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                              }`}
                            >
                              {item.isCorrect ? "Correct" : "Incorrect"}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                            Your answer:{" "}
                            <strong className="text-slate-900 dark:text-slate-200">
                              {item.selectedAnswer !== undefined
                                ? item.question.options[item.selectedAnswer]
                                : "Not answered"}
                            </strong>
                          </p>
                          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                            Correct answer:{" "}
                            <strong>
                              Option{" "}
                              {String.fromCharCode(
                                65 + item.question.correctAnswer
                              )}{" "}
                              —{" "}
                              {
                                item.question.options[
                                  item.question.correctAnswer
                                ]
                              }
                            </strong>
                          </p>

                          <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                            <strong>Explanation:</strong>{" "}
                            {item.question.explanation}
                          </p>

                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() =>
                                handleLearnMore(attempt.subject, item.question)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                            >
                              <Sparkles size={13} /> Learn More
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        onConfirm={handleClearHistory}
        variant="danger"
        title="Clear Quiz History?"
        message="This will permanently delete all locally stored quiz attempts for your account in this browser. This action cannot be undone."
        confirmLabel="Clear History"
        cancelLabel="Keep History"
      />

      <LearnMoreModal
        isOpen={learnMoreData !== null}
        onClose={() => setLearnMoreData(null)}
        data={learnMoreData}
      />
    </div>
  );
};

export default QuizHistory;
