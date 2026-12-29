import { AlertCircle, CheckCircle2, Clock, Send } from "lucide-react";
import { Modal } from "./Modal";

interface QuizSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  answeredCount: number;
  totalQuestions: number;
  formattedTimeRemaining: string;
}

export const QuizSubmissionModal = ({
  isOpen,
  onClose,
  onConfirmSubmit,
  answeredCount,
  totalQuestions,
  formattedTimeRemaining,
}: QuizSubmissionModalProps) => {
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Ready to Submit?"
      description="Your answers will be scored and saved to your quiz history."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Return to Quiz
          </button>
          <button
            type="button"
            onClick={onConfirmSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Send size={15} />
            Submit Quiz
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/40">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={14} /> Answered
            </div>
            <p className="mt-1 text-2xl font-bold text-emerald-900 dark:text-emerald-100">
              {answeredCount} / {totalQuestions}
            </p>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              unansweredCount > 0
                ? "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/40"
                : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60"
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                unansweredCount > 0
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <AlertCircle size={14} /> Unanswered
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {unansweredCount}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800">
          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Clock size={16} /> Time Remaining
          </span>
          <strong className="font-mono text-slate-900 dark:text-white">
            {formattedTimeRemaining}
          </strong>
        </div>

        {unansweredCount > 0 ? (
          <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-300">
            You still have {unansweredCount} unanswered{" "}
            {unansweredCount === 1 ? "question" : "questions"}. You can return
            to review them before submitting.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            All questions have been answered. Submit whenever you are ready to
            view your score and explanations.
          </p>
        )}
      </div>
    </Modal>
  );
};
