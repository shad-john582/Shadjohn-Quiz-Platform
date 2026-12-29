import { useMemo, useState, type FormEvent } from "react";
import { Award, CheckCircle2, Lock, Save, User, Palette } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { useTheme, type ThemeMode } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { getQuizHistory } from "../utils/quizHistory";
import { getCompletedMaterialIds } from "../utils/platformData";
import { ACHIEVEMENTS, evaluateGamification } from "../data/achievements";

const StudentProfile = () => {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [gradeLevel, setGradeLevel] = useState(user?.gradeLevel ?? "SS2");
  const [learningGoal, setLearningGoal] = useState(
    user?.learningGoal ?? "Master core concepts and score 80%+"
  );
  const [bio, setBio] = useState(user?.bio ?? "");

  const history = useMemo(() => getQuizHistory(user?.id), [user?.id]);
  const completedMaterials = useMemo(
    () => getCompletedMaterialIds(user?.id),
    [user?.id]
  );

  const gamification = useMemo(
    () =>
      evaluateGamification(history, completedMaterials.length, user?.id)
        .profile,
    [history, completedMaterials.length, user?.id]
  );

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile({
      name: name.trim() || user?.name,
      gradeLevel: gradeLevel.trim(),
      learningGoal: learningGoal.trim(),
      bio: bio.trim(),
    });
    showToast("Profile updated", {
      description: "Your learning preferences have been saved locally.",
      variant: "success",
    });
  };

  return (
    <DashboardLayout title="Student Profile & Preferences" role="student">
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
          onSubmit={handleSave}
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <User size={20} className="text-blue-600 dark:text-blue-400" />
            Personal Learning Profile
          </h2>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Email
            </label>
            <input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Grade / Track
            </label>
            <input
              type="text"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="e.g. SS2 Science"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Learning Goal
            </label>
            <input
              type="text"
              value={learningGoal}
              onChange={(e) => setLearningGoal(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              About Me
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your favorite subjects or study goals..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <Palette size={15} />
              Appearance Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTheme(mode)}
                  className={`rounded-xl border py-2 text-xs font-bold capitalize transition-colors ${
                    theme === mode
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Save size={16} /> Save Profile
          </button>
        </form>

        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Current Rank
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  {gamification.level.name}
                </h2>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-extrabold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {gamification.xp} XP
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                style={{ width: `${gamification.progressToNextLevel}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {gamification.nextLevelName
                ? `${gamification.progressToNextLevel}% progress toward ${gamification.nextLevelName}`
                : "Highest learning tier unlocked"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Award size={20} className="text-blue-600 dark:text-blue-400" />
              Achievements ({gamification.unlockedIds.length}/
              {ACHIEVEMENTS.length})
            </h2>

            <div className="space-y-2.5">
              {ACHIEVEMENTS.map((badge) => {
                const unlockedAt = gamification.unlockedMap[badge.id];
                const unlocked = Boolean(unlockedAt);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                      unlocked
                        ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                        : "border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-800/30"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          unlocked
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                        }`}
                      >
                        {unlocked ? <CheckCircle2 size={16} /> : <Lock size={15} />}
                      </span>
                      <div>
                        <strong className="text-sm font-bold text-slate-900 dark:text-white">
                          {badge.title}
                        </strong>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {badge.description}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-blue-700 dark:text-blue-300">
                      +{badge.xpReward} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
