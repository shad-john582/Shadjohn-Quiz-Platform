import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Modal } from "./Modal";
import { SUBJECT_CATALOG } from "../../data/subjects";
import { getQuizQuestions } from "../../data/questions";
import type { Question } from "../../types/quiz";

interface QuickQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSubject?: string;
}

const SAMPLE_SUBJECTS = SUBJECT_CATALOG.slice(0, 7);

export const QuickQuizModal = ({
  isOpen,
  onClose,
  initialSubject,
}: QuickQuizModalProps) => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(
    initialSubject ?? null
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const sampleQuestions: Question[] = useMemo(() => {
    if (!selectedSubject) return [];
    return getQuizQuestions(selectedSubject, "beginner", 3, undefined, {
      shuffle: true,
    });
  }, [selectedSubject]);

  const resetAll = (keepSubject?: string | null) => {
    setSelectedSubject(keepSubject ?? null);
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsFinished(false);
  };

  const handleClose = () => {
    resetAll(initialSubject ?? null);
    onClose();
  };

  const handleSelectSubject = (subjectName: string) => {
    setSelectedSubject(subjectName);
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsFinished(false);
  };

  const currentQuestion = sampleQuestions[questionIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect =
    hasAnswered &&
    currentQuestion &&
    selectedOption === currentQuestion.correctAnswer;

  const handlePickOption = (idx: number) => {
    if (hasAnswered || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (questionIndex < sampleQuestions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      title={
        !selectedSubject
          ? "Try a Quick 3-Question Preview"
          : isFinished
            ? "Quick Preview Complete"
            : `${selectedSubject} — Quick Preview`
      }
      description={
        !selectedSubject
          ? "Pick a subject to experience Shadjohn's instant feedback—no sign-up needed."
          : isFinished
            ? "Preview results are not saved to an account."
            : `Question ${questionIndex + 1} of ${sampleQuestions.length}`
      }
    >
      {!selectedSubject ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SAMPLE_SUBJECTS.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => handleSelectSubject(subj.name)}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-400 dark:hover:bg-slate-800"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {subj.name}
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
                  />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {subj.shortDescription}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : isFinished ? (
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Sparkles size={30} />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {selectedSubject} Preview Score
            </p>
            <h3 className="mt-1 text-4xl font-extrabold text-slate-900 dark:text-white">
              {score} / {sampleQuestions.length}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {score === sampleQuestions.length
                ? "Great accuracy. Create a free account to unlock full timed quizzes, progress charts, and achievements."
                : "Every question builds momentum. Create a free account to track your scores and review explanations anytime."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => resetAll(selectedSubject)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={16} />
              Try Another Set
            </button>
            <button
              type="button"
              onClick={() => resetAll(null)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Switch Subject
            </button>
            <button
              type="button"
              onClick={() => {
                handleClose();
                navigate(
                  `/signup?role=student&redirect=${encodeURIComponent(
                    `/quiz-selection?subject=${encodeURIComponent(selectedSubject)}`
                  )}`
                );
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Create Free Account
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : currentQuestion ? (
        <div className="space-y-5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${((questionIndex + 1) / sampleQuestions.length) * 100}%`,
              }}
            />
          </div>

          <div>
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {currentQuestion.topic}
            </span>
            <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="space-y-2.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelectedOption = selectedOption === idx;
              const isRightOption = idx === currentQuestion.correctAnswer;

              let optionStyle =
                "border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-blue-500";
              if (hasAnswered) {
                if (isRightOption) {
                  optionStyle =
                    "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200";
                } else if (isSelectedOption) {
                  optionStyle =
                    "border-red-500 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200";
                } else {
                  optionStyle =
                    "border-slate-200 bg-slate-50/60 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500";
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handlePickOption(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </div>
                  {hasAnswered && isRightOption && (
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-emerald-600 dark:text-emerald-400"
                    />
                  )}
                  {hasAnswered && isSelectedOption && !isRightOption && (
                    <XCircle
                      size={18}
                      className="shrink-0 text-red-600 dark:text-red-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                isCorrect
                  ? "border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              }`}
            >
              <p className="font-semibold">
                {isCorrect ? "Correct!" : "Not quite — here is why:"}
              </p>
              <p className="mt-1 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => resetAll(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Change Subject
            </button>

            <button
              type="button"
              disabled={!hasAnswered}
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {questionIndex < sampleQuestions.length - 1
                ? "Next Question"
                : "See Preview Result"}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          No preview questions available for this subject right now.
        </p>
      )}
    </Modal>
  );
};
