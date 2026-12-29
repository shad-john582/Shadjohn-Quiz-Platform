import { useNavigate } from "react-router-dom";
import { BookOpen, Lightbulb, Play, CheckCircle2 } from "lucide-react";
import { Modal } from "./Modal";

export interface LearnMoreTopicData {
  subject: string;
  topic?: string;
  question: string;
  correctAnswerText: string;
  explanation: string;
  learningTip?: string;
}

interface LearnMoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: LearnMoreTopicData | null;
}

export const LearnMoreModal = ({
  isOpen,
  onClose,
  data,
}: LearnMoreModalProps) => {
  const navigate = useNavigate();

  if (!data) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={`Concept Guide: ${data.topic || data.subject}`}
      description={`${data.subject} • Curated study breakdown`}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Continue Reviewing
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(
                `/quiz-selection?subject=${encodeURIComponent(data.subject)}`
              );
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Play size={15} />
            Practise {data.subject} Again
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Question Reviewed
          </p>
          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
            {data.question}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={15} />
            Key Takeaway & Answer
          </div>
          <p className="mt-1.5 font-bold text-emerald-950 dark:text-emerald-100">
            {data.correctAnswerText}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-emerald-900 dark:text-emerald-200">
            {data.explanation}
          </p>
        </div>

        {data.learningTip && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              <Lightbulb size={15} />
              Study Tip
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-blue-950 dark:text-blue-100">
              {data.learningTip}
            </p>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <BookOpen size={15} />
            Recommended Next Practice
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Read the related study notes in{" "}
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/materials");
              }}
              className="font-semibold text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
            >
              Learning Materials
            </button>{" "}
            or start another {data.subject} quiz to reinforce this concept.
          </p>
        </div>
      </div>
    </Modal>
  );
};
