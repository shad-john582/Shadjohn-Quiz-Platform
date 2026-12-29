import { Award, Sparkles } from "lucide-react";
import { Modal } from "./Modal";
import type { AchievementDefinition } from "../../types/quiz";

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: AchievementDefinition[];
}

export const AchievementModal = ({
  isOpen,
  onClose,
  achievements,
}: AchievementModalProps) => {
  if (achievements.length === 0) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Achievement Unlocked"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto"
        >
          Keep Learning
        </button>
      }
    >
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-lg">
          <Award size={32} />
        </div>

        <div className="space-y-3">
          {achievements.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-left dark:border-blue-900/50 dark:bg-blue-950/30"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <Sparkles size={15} className="text-blue-600 dark:text-blue-400" />
                  {item.title}
                </strong>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-blue-300">
                  +{item.xpReward} XP
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
