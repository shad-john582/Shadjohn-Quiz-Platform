import {
  getUserScopedKey,
  safeReadStorage,
  safeRemoveStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "../constants/storageKeys";
import type { Question, QuizAttempt } from "../types/quiz";

export type QuizQuestion = Pick<
  Question,
  "question" | "options" | "correctAnswer" | "explanation"
> & {
  id?: string;
  subject?: string;
  topic?: string;
  difficulty?: Question["difficulty"];
  learningTip?: string;
};

export type { QuizAttempt };

const resolveActiveUserId = (explicitUserId?: string): string | undefined => {
  if (explicitUserId) return explicitUserId;
  try {
    const raw =
      sessionStorage.getItem(STORAGE_KEYS.TAB_USER) ??
      localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { id?: string };
    return parsed?.id;
  } catch {
    return undefined;
  }
};

export const getQuizHistory = (userId?: string): QuizAttempt[] => {
  const effectiveId = resolveActiveUserId(userId);
  const scopedKey = getUserScopedKey(STORAGE_KEYS.QUIZ_HISTORY, effectiveId);
  const scoped = safeReadStorage<QuizAttempt[]>(scopedKey, []);
  if (Array.isArray(scoped) && scoped.length > 0) {
    return scoped;
  }

  // Fallback check on legacy unscoped key only for attempts matching this user or untagged legacy attempts if no scoped history exists yet
  const legacy = safeReadStorage<QuizAttempt[]>(STORAGE_KEYS.QUIZ_HISTORY, []);
  if (!Array.isArray(legacy) || legacy.length === 0) {
    return [];
  }

  if (!effectiveId) return legacy;
  return legacy.filter((item) => item.userId === effectiveId);
};

export const saveQuizAttempt = (
  attempt: QuizAttempt,
  userId?: string
): boolean => {
  const effectiveId = resolveActiveUserId(userId ?? attempt.userId);
  const scopedKey = getUserScopedKey(STORAGE_KEYS.QUIZ_HISTORY, effectiveId);
  const history = getQuizHistory(effectiveId);

  // Prevent duplicate session records by ID
  if (history.some((item) => item.id === attempt.id)) {
    return false;
  }

  const normalizedAttempt: QuizAttempt = {
    ...attempt,
    userId: effectiveId,
  };

  const updatedHistory = [normalizedAttempt, ...history];
  safeWriteStorage(scopedKey, updatedHistory);
  return true;
};

export const clearQuizHistory = (userId?: string): void => {
  const effectiveId = resolveActiveUserId(userId);
  const scopedKey = getUserScopedKey(STORAGE_KEYS.QUIZ_HISTORY, effectiveId);
  safeRemoveStorage(scopedKey);
};
