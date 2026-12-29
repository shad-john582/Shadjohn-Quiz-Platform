export const STORAGE_PREFIX = "shadjohn_quiz_";

export const STORAGE_KEYS = {
  USER: "quizplatform_user",
  TAB_USER: "quizplatform_tab_user",
  USERS_DIRECTORY: "quizplatform_users",
  SETTINGS: "quizplatform_settings",
  QUESTION_BANK: "quizplatform_question_bank",
  MATERIALS: "quizplatform_materials",
  COMPLETED_MATERIALS: "quizplatform_completed_materials",
  STUDENT_MATERIALS: "quizplatform_student_materials",
  ASSIGNMENTS: "quizplatform_assignments",
  QUIZ_HISTORY: "quizplatform_history",
  CLASSROOMS: "quizplatform_classrooms",
  COMPETITIONS: "quizplatform_competitions",
  THEME: `${STORAGE_PREFIX}theme`,
  GAMIFICATION: `${STORAGE_PREFIX}gamification`,
  ONBOARDING_SEEN: `${STORAGE_PREFIX}onboarding_seen`,
  ACTIVE_QUIZ_DRAFT: `${STORAGE_PREFIX}active_quiz_draft`,
} as const;

export const getUserScopedKey = (baseKey: string, userId?: string): string => {
  if (!userId) return `${baseKey}_guest`;
  return `${baseKey}_${userId}`;
};

export const safeReadStorage = <T>(key: string, fallback: T): T => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const safeWriteStorage = <T>(key: string, value: T): boolean => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const safeRemoveStorage = (key: string): void => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage unavailability
  }
};
