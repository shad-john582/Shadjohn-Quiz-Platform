import { useNavigate } from "react-router-dom";
import { GraduationCap, LogIn, UserPlus } from "lucide-react";
import { Modal } from "./Modal";

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  redirectTo?: string;
  title?: string;
  description?: string;
}

export const AuthPromptModal = ({
  isOpen,
  onClose,
  redirectTo,
  title = "Ready to continue your learning journey?",
  description = "Create a free Shadjohn account to save your quiz history, track progress charts, and unlock personal achievements.",
}: AuthPromptModalProps) => {
  const navigate = useNavigate();
  const query = redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : "";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          Continue Exploring
        </button>
      }
    >
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
          <GraduationCap size={28} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/signup${query}`);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <UserPlus size={16} />
            Create Free Account
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/login${query}`);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <LogIn size={16} />
            Log In
          </button>
        </div>
      </div>
    </Modal>
  );
};
