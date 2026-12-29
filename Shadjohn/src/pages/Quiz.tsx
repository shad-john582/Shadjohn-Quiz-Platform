import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
  LogOut,
  AlertTriangle,
  BookOpen,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import { getQuizHistory, saveQuizAttempt } from "../utils/quizHistory";
import {
  getCompletedMaterialIds,
  getPlatformSettings,
  getQuestionsForQuiz,
} from "../utils/platformData";
import { evaluateGamification } from "../data/achievements";
import { QuizSubmissionModal } from "../components/modals/QuizSubmissionModal";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import { EmptyState } from "../components/ui/EmptyState";

const SUBMITTED_SESSION_KEY = "shadjohn_quiz_last_submitted_token";

const Quiz = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const subject = searchParams.get("subject") || "Mathematics";
  const level = searchParams.get("level") || "beginner";
  const [attemptToken] = useState(
    () => `${subject}:${level}:${Date.now()}`
  );

  const settings = useMemo(() => getPlatformSettings(), []);
  const totalDurationSeconds = (settings.defaultQuizMinutes || 10) * 60;

  const questions = useMemo(
    () => getQuestionsForQuiz(subject, level, 10, true),
    [subject, level]
  );

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(totalDurationSeconds);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const hasSubmittedRef = useRef(false);
  const answersRef = useRef<Record<number, number>>({});
  const timeLeftRef = useRef<number>(totalDurationSeconds);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  // Guard against navigating back into an already submitted attempt in the same tab
  useEffect(() => {
    try {
      const lastToken = sessionStorage.getItem(SUBMITTED_SESSION_KEY);
      if (lastToken && lastToken === `${subject}:${level}:submitted`) {
        sessionStorage.removeItem(SUBMITTED_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [subject, level]);

  const finalizeAndSubmit = useCallback(
    (autoExpired = false) => {
      if (hasSubmittedRef.current || questions.length === 0) return;
      hasSubmittedRef.current = true;
      setSubmitModalOpen(false);
      setExitModalOpen(false);

      const finalAnswers = answersRef.current;
      const score = questions.filter(
        (question, index) => finalAnswers[index] === question.correctAnswer
      ).length;

      const percentage = Math.round((score / questions.length) * 100);
      const timeSpentSeconds = Math.max(
        1,
        totalDurationSeconds - timeLeftRef.current
      );

      const attemptId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const attempt = {
        id: attemptId,
        userId: user?.id,
        subject,
        level,
        score,
        totalQuestions: questions.length,
        percentage,
        passed: percentage >= settings.passThreshold,
        date: new Date().toISOString(),
        timeSpentSeconds,
        questions,
        answers: finalAnswers,
      };

      saveQuizAttempt(attempt, user?.id);

      const updatedHistory = getQuizHistory(user?.id);
      const completedMatCount = getCompletedMaterialIds(user?.id).length;
      const { newlyUnlocked } = evaluateGamification(
        updatedHistory,
        completedMatCount,
        user?.id
      );

      try {
        sessionStorage.setItem(SUBMITTED_SESSION_KEY, attemptToken);
      } catch {
        // ignore
      }

      showToast(
        autoExpired ? "Time is up — quiz submitted" : "Quiz submitted",
        {
          description: `You scored ${score}/${questions.length} (${percentage}%).`,
          variant: attempt.passed ? "success" : "info",
        }
      );

      navigate("/quiz-results", {
        replace: true,
        state: {
          ...attempt,
          newlyUnlockedAchievements: newlyUnlocked,
        },
      });
    },
    [
      attemptToken,
      level,
      navigate,
      questions,
      settings.passThreshold,
      showToast,
      subject,
      totalDurationSeconds,
      user?.id,
    ]
  );

  // Countdown timer (StrictMode-safe single interval)
  useEffect(() => {
    if (questions.length === 0) return;

    const timer = window.setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          return 0;
        }
        return previousTime - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [questions.length]);

  // Automatically submit when timer reaches 0
  useEffect(() => {
    if (questions.length > 0 && timeLeft === 0 && !hasSubmittedRef.current) {
      finalizeAndSubmit(true);
    }
  }, [timeLeft, questions.length, finalizeAndSubmit]);

  // Warn on accidental browser tab close/refresh while quiz is active
  useEffect(() => {
    if (questions.length === 0) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasSubmittedRef.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [questions.length]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<BookOpen size={28} />}
          title="No Questions Available for This Selection"
          description={`We couldn't find ${level} questions for ${subject} right now. Choose another subject or difficulty level to begin.`}
          action={
            <button
              type="button"
              onClick={() => navigate("/quiz-selection")}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to Quiz Selection
            </button>
          }
        />
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(0, currentQuestion), questions.length - 1);
  const question = questions[safeIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = ((safeIndex + 1) / questions.length) * 100;
  const isWarningTime = timeLeft <= 60 && timeLeft > 20;
  const isCriticalTime = timeLeft <= 20;

  const handleAnswerSelect = (optionIndex: number) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [safeIndex]: optionIndex,
    }));
  };

  const toggleFlag = () => {
    setFlagged((prev) => ({
      ...prev,
      [safeIndex]: !prev[safeIndex],
    }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Assessment Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
              {subject} Quiz
            </h1>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold capitalize text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              {level}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Pass threshold: {settings.passThreshold}% • Answered {answeredCount}{" "}
            of {questions.length}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            aria-live="off"
            aria-label={`Time remaining: ${formatTime(timeLeft)}`}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-bold transition-colors ${
              isCriticalTime
                ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                : isWarningTime
                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                  : "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            }`}
          >
            {isCriticalTime ? (
              <AlertTriangle size={16} />
            ) : (
              <Clock size={16} />
            )}
            <span>{formatTime(timeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-red-400"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Question Area */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  Question {safeIndex + 1} of {questions.length}
                </span>
                {question.topic && (
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    {question.topic}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={toggleFlag}
                aria-pressed={Boolean(flagged[safeIndex])}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  flagged[safeIndex]
                    ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Flag size={14} />
                {flagged[safeIndex] ? "Flagged for Review" : "Flag Question"}
              </button>
            </div>

            <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {question.question}
            </h2>

            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
              {question.options.map((option, index) => {
                const isSelected = answers[safeIndex] === index;
                return (
                  <button
                    key={`${question.id}-${index}`}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleAnswerSelect(index)}
                    className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left text-sm font-medium transition-all sm:text-base ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/50 dark:text-white"
                        : "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-blue-500"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="leading-snug">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Controls */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
                disabled={safeIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <div className="flex items-center gap-2.5">
                {safeIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentQuestion((prev) =>
                        Math.min(questions.length - 1, prev + 1)
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Send size={15} />
                  Submit Quiz
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Question Navigator Panel */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Question Navigator
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump directly to any question or review flagged items.
            </p>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((_, idx) => {
                const isCurrent = safeIndex === idx;
                const isAnswered = answers[idx] !== undefined;
                const isFlagged = Boolean(flagged[idx]);

                let pillClass =
                  "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
                if (isCurrent) {
                  pillClass =
                    "border-blue-600 bg-blue-600 text-white shadow-xs";
                } else if (isFlagged) {
                  pillClass =
                    "border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
                } else if (isAnswered) {
                  pillClass =
                    "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to question ${idx + 1}${isAnswered ? ", answered" : ", unanswered"}${isFlagged ? ", flagged" : ""}`}
                    onClick={() => setCurrentQuestion(idx)}
                    className={`flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition-all ${pillClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-emerald-500/80" />
                  Answered
                </span>
                <strong>{answeredCount}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-slate-300 dark:bg-slate-700" />
                  Unanswered
                </span>
                <strong>{questions.length - answeredCount}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-amber-400" />
                  Flagged
                </span>
                <strong>{Object.values(flagged).filter(Boolean).length}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <QuizSubmissionModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onConfirmSubmit={() => finalizeAndSubmit(false)}
        answeredCount={answeredCount}
        totalQuestions={questions.length}
        formattedTimeRemaining={formatTime(timeLeft)}
      />

      <ConfirmModal
        isOpen={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        onConfirm={() => {
          hasSubmittedRef.current = true;
          setExitModalOpen(false);
          navigate("/quiz-selection");
        }}
        variant="warning"
        title="Leave Active Quiz?"
        message="Your current answers have not been submitted yet and will be lost if you leave now."
        confirmLabel="Leave Quiz"
        cancelLabel="Continue Quiz"
      />
    </div>
  );
};

export default Quiz;
