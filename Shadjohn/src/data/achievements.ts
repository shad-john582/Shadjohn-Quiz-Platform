import type {
  AchievementDefinition,
  GamificationProfile,
  LearningLevelInfo,
  QuizAttempt,
} from "../types/quiz";
import {
  getUserScopedKey,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "../constants/storageKeys";

export const XP_RULES = {
  QUIZ_COMPLETED: 30,
  QUIZ_PASSED_BONUS: 20,
  PERFECT_SCORE_BONUS: 40,
  NEW_SUBJECT_BONUS: 25,
  MATERIAL_READ: 15,
  REVIEW_EXPLANATIONS: 10,
} as const;

export const LEARNING_LEVELS: LearningLevelInfo[] = [
  { name: "Curious Learner", minXp: 0, nextXp: 100 },
  { name: "Knowledge Seeker", minXp: 100, nextXp: 250 },
  { name: "Rising Scholar", minXp: 250, nextXp: 500 },
  { name: "Confident Thinker", minXp: 500, nextXp: 900 },
  { name: "Knowledge Champion", minXp: 900, nextXp: null },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first_steps",
    title: "First Steps",
    description: "Complete your first quiz on Shadjohn.",
    iconName: "sparkles",
    xpReward: 25,
  },
  {
    id: "perfect_mind",
    title: "Perfect Mind",
    description: "Achieve a 100% score on any quiz.",
    iconName: "award",
    xpReward: 50,
  },
  {
    id: "getting_consistent",
    title: "Getting Consistent",
    description: "Complete at least 3 quizzes.",
    iconName: "flame",
    xpReward: 35,
  },
  {
    id: "knowledge_explorer",
    title: "Knowledge Explorer",
    description: "Attempt quizzes in 3 or more different subjects.",
    iconName: "compass",
    xpReward: 40,
  },
  {
    id: "rising_scholar",
    title: "Rising Scholar",
    description: "Complete 5 quizzes to build strong momentum.",
    iconName: "trophy",
    xpReward: 60,
  },
  {
    id: "improvement_matters",
    title: "Improvement Matters",
    description: "Improve your score on a repeated attempt in the same subject.",
    iconName: "trending-up",
    xpReward: 45,
  },
  {
    id: "curious_mind",
    title: "Curious Mind",
    description: "Explore answers or explanations to deepen understanding.",
    iconName: "book-open",
    xpReward: 20,
  },
  {
    id: "challenge_ready",
    title: "Challenge Ready",
    description: "Complete an Advanced-level quiz.",
    iconName: "zap",
    xpReward: 40,
  },
];

interface StoredGamificationState {
  weeklyGoal: number;
  unlockedMap: Record<string, string>;
  reviewedAnswersCount: number;
  classroomChallengesCompleted: number;
}

const DEFAULT_STATE: StoredGamificationState = {
  weeklyGoal: 5,
  unlockedMap: {},
  reviewedAnswersCount: 0,
  classroomChallengesCompleted: 0,
};

const getState = (userId?: string): StoredGamificationState => {
  const key = getUserScopedKey(STORAGE_KEYS.GAMIFICATION, userId);
  return {
    ...DEFAULT_STATE,
    ...safeReadStorage<Partial<StoredGamificationState>>(key, DEFAULT_STATE),
  };
};

const saveState = (state: StoredGamificationState, userId?: string): void => {
  const key = getUserScopedKey(STORAGE_KEYS.GAMIFICATION, userId);
  safeWriteStorage(key, state);
};

const toLocalDayKey = (isoOrDate: string | Date): string => {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Calculates consecutive active days ending today or yesterday from real attempt timestamps.
 */
export const calculateStreakDays = (history: readonly QuizAttempt[]): number => {
  if (history.length === 0) return 0;

  const activeDays = new Set(
    history.map((item) => toLocalDayKey(item.date)).filter(Boolean)
  );
  if (activeDays.size === 0) return 0;

  const today = new Date();
  const todayKey = toLocalDayKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = toLocalDayKey(yesterday);

  // Streak is alive if user practiced today or yesterday
  const cursor = activeDays.has(todayKey)
    ? new Date(today)
    : activeDays.has(yesterdayKey)
      ? new Date(yesterday)
      : null;

  if (!cursor) return 0;

  let streak = 0;
  while (activeDays.has(toLocalDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

const countWeeklyCompleted = (history: readonly QuizAttempt[]): number => {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sun
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(now.getDate() - dayOfWeek);

  return history.filter((item) => {
    const t = new Date(item.date).getTime();
    return !Number.isNaN(t) && t >= weekStart.getTime();
  }).length;
};

const hasImprovedInSameSubject = (history: readonly QuizAttempt[]): boolean => {
  const bySubject = new Map<string, QuizAttempt[]>();
  for (const attempt of history) {
    const subj = attempt.subject.toLowerCase();
    const list = bySubject.get(subj) ?? [];
    list.push(attempt);
    bySubject.set(subj, list);
  }

  for (const attempts of bySubject.values()) {
    if (attempts.length < 2) continue;
    const chronological = [...attempts].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    let minSoFar = chronological[0].percentage;
    for (let i = 1; i < chronological.length; i++) {
      if (chronological[i].percentage > minSoFar) {
        return true;
      }
      minSoFar = Math.min(minSoFar, chronological[i].percentage);
    }
  }
  return false;
};

export const getLevelForXp = (xp: number): LearningLevelInfo => {
  let current = LEARNING_LEVELS[0];
  for (const level of LEARNING_LEVELS) {
    if (xp >= level.minXp) {
      current = level;
    }
  }
  return current;
};

export const markAnswerReviewed = (userId?: string): string[] => {
  const state = getState(userId);
  const next: StoredGamificationState = {
    ...state,
    reviewedAnswersCount: state.reviewedAnswersCount + 1,
  };
  if (!next.unlockedMap.curious_mind) {
    next.unlockedMap = {
      ...next.unlockedMap,
      curious_mind: new Date().toISOString(),
    };
    saveState(next, userId);
    return ["curious_mind"];
  }
  saveState(next, userId);
  return [];
};

export const setWeeklyLearningGoal = (goal: number, userId?: string): number => {
  const safeGoal = Math.max(1, Math.min(50, Math.round(goal)));
  const state = getState(userId);
  saveState({ ...state, weeklyGoal: safeGoal }, userId);
  return safeGoal;
};

export const evaluateGamification = (
  history: readonly QuizAttempt[],
  completedMaterialCount: number,
  userId?: string
): { profile: GamificationProfile; newlyUnlocked: AchievementDefinition[] } => {
  const state = getState(userId);
  const uniqueSubjects = new Set(
    history.map((h) => h.subject.split(" (")[0].trim().toLowerCase())
  );

  const conditions: Record<string, boolean> = {
    first_steps: history.length >= 1,
    perfect_mind: history.some((h) => h.percentage === 100),
    getting_consistent: history.length >= 3,
    knowledge_explorer: uniqueSubjects.size >= 3,
    rising_scholar: history.length >= 5,
    improvement_matters: hasImprovedInSameSubject(history),
    curious_mind: state.reviewedAnswersCount > 0,
    challenge_ready: history.some(
      (h) => h.level.toLowerCase() === "advanced"
    ),
  };

  const nowIso = new Date().toISOString();
  const nextUnlockedMap = { ...state.unlockedMap };
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (conditions[achievement.id] && !nextUnlockedMap[achievement.id]) {
      nextUnlockedMap[achievement.id] = nowIso;
      newlyUnlocked.push(achievement);
    }
  }

  if (newlyUnlocked.length > 0) {
    saveState({ ...state, unlockedMap: nextUnlockedMap }, userId);
  }

  const unlockedIds = Object.keys(nextUnlockedMap);

  const quizXp = history.reduce((sum, attempt) => {
    let earned = XP_RULES.QUIZ_COMPLETED;
    if (attempt.passed) earned += XP_RULES.QUIZ_PASSED_BONUS;
    if (attempt.percentage === 100) earned += XP_RULES.PERFECT_SCORE_BONUS;
    return sum + earned;
  }, 0);

  const achievementXp = ACHIEVEMENTS.reduce(
    (sum, item) => (nextUnlockedMap[item.id] ? sum + item.xpReward : sum),
    0
  );

  const totalXp =
    quizXp +
    uniqueSubjects.size * XP_RULES.NEW_SUBJECT_BONUS +
    completedMaterialCount * XP_RULES.MATERIAL_READ +
    (state.reviewedAnswersCount > 0 ? XP_RULES.REVIEW_EXPLANATIONS : 0) +
    achievementXp;

  const level = getLevelForXp(totalXp);
  const currentLevelIdx = LEARNING_LEVELS.findIndex((l) => l.name === level.name);
  const nextLevel =
    currentLevelIdx >= 0 && currentLevelIdx < LEARNING_LEVELS.length - 1
      ? LEARNING_LEVELS[currentLevelIdx + 1]
      : null;

  const progressToNextLevel =
    level.nextXp !== null
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((totalXp - level.minXp) / (level.nextXp - level.minXp)) * 100
            )
          )
        )
      : 100;

  return {
    profile: {
      xp: totalXp,
      level,
      nextLevelName: nextLevel?.name ?? null,
      progressToNextLevel,
      streakDays: calculateStreakDays(history),
      weeklyGoal: state.weeklyGoal,
      weeklyCompleted: countWeeklyCompleted(history),
      unlockedIds,
      unlockedMap: nextUnlockedMap,
    },
    newlyUnlocked,
  };
};
