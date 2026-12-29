import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileQuestion,
  Target,
} from "lucide-react";
import { Modal } from "./Modal";
import type { Difficulty } from "../../types/quiz";

interface QuizInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: () => void;
  subject: string;
  difficulty: Difficulty;
  questionCount: number;
  durationMinutes: number;
  passThreshold: number;
}

export const QuizInstructionsModal = ({
  isOpen,
  onClose,
  onStart,
  subject,
  difficulty,
  questionCount,
  durationMinutes,
  passThreshold,
}: QuizInstructionsModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title="Quiz Briefing"
      description="Review the session details before your timer begins."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Back to Selection
          </button>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Start Quiz Now
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Selected Assessment
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {subject}
            </h3>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold capitalize text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-300">
            {difficulty} Level
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 p-3 text-center dark:border-slate-800">
            <FileQuestion
              size={18}
              className="mx-auto text-blue-600 dark:text-blue-400"
            />
            <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              {questionCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Questions
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-center dark:border-slate-800">
            <Clock
              size={18}
              className="mx-auto text-violet-600 dark:text-violet-400"
            />
            <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              {durationMinutes} min
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Time Limit
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 text-center dark:border-slate-800">
            <Target
              size={18}
              className="mx-auto text-emerald-600 dark:text-emerald-400"
            />
            <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              {passThreshold}%
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pass Mark
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">
            How this quiz works:
          </p>
          <ul className="space-y-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <span>
                Navigate freely between questions using Previous, Next, or the
                question navigator pills.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <span>
                Flag questions you want to double-check before submitting.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <span>
                If the countdown reaches 00:00, your current answers are
                submitted automatically.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <span>
                You can review correct answers, explanations, and topic tips
                after submission.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
};
