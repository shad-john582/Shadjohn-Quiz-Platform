import type { QuizQuestion } from "./quizHistory";
import type { User, userRole, UserStatus } from "../types/user";
import type { Difficulty, Question } from "../types/quiz";
import { SUBJECT_NAMES } from "../data/subjects";
import { BASE_QUESTIONS, getQuizQuestions, isValidQuestion } from "../data/questions";
import {
  getUserScopedKey,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "../constants/storageKeys";

export type QuizLevel = Difficulty;

export const SUBJECTS = SUBJECT_NAMES;

export interface BankQuestion extends QuizQuestion {
  id: string;
  subject: string;
  topic?: string;
  level: QuizLevel;
  learningTip?: string;
  createdBy?: string;
  isCustom?: boolean;
}

export interface LearningMaterial {
  id: string;
  title: string;
  subject: string;
  level: QuizLevel;
  type: "Notes" | "PDF Guide" | "Video Summary" | "Practice Sheet";
  summary: string;
  content: string;
  resourceUrl?: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  level: QuizLevel;
  dueDate: string;
  targetScore: number;
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface PlatformSettings {
  platformName: string;
  allowRegistration: boolean;
  passThreshold: number;
  defaultQuizMinutes: number;
  enableCompetitions: boolean;
  announcementBanner: string;
}

const CUSTOM_QUESTIONS_KEY = "shadjohn_quiz_custom_questions";
const QUESTION_BANK_LEGACY_KEY = STORAGE_KEYS.QUESTION_BANK;
const MATERIALS_KEY = STORAGE_KEYS.MATERIALS;
const COMPLETED_MATERIALS_KEY = STORAGE_KEYS.COMPLETED_MATERIALS;
const ASSIGNMENTS_KEY = STORAGE_KEYS.ASSIGNMENTS;
const SETTINGS_KEY = STORAGE_KEYS.SETTINGS;
const USERS_KEY = STORAGE_KEYS.USERS_DIRECTORY;

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const toBankQuestion = (q: Question): BankQuestion => ({
  id: q.id,
  subject: q.subject,
  topic: q.topic,
  level: q.difficulty,
  question: q.question,
  options: q.options,
  correctAnswer: q.correctAnswer,
  explanation: q.explanation,
  learningTip: q.learningTip,
  createdBy: q.createdBy,
  isCustom: q.isCustom,
});

const toQuestionModel = (bq: BankQuestion): Question => ({
  id: bq.id,
  subject: bq.subject,
  topic: bq.topic ?? "General",
  difficulty: bq.level,
  question: bq.question,
  options: bq.options,
  correctAnswer: bq.correctAnswer,
  explanation: bq.explanation,
  learningTip: bq.learningTip,
  createdBy: bq.createdBy,
  isCustom: bq.isCustom,
});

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

const getCustomQuestions = (): BankQuestion[] => {
  const saved = safeReadStorage<BankQuestion[] | null>(CUSTOM_QUESTIONS_KEY, null);
  if (Array.isArray(saved)) {
    return saved;
  }

  // Migrate any custom questions from the legacy combined bank key
  const legacy = safeReadStorage<BankQuestion[]>(QUESTION_BANK_LEGACY_KEY, []);
  const migratedCustom = Array.isArray(legacy)
    ? legacy.filter((q) => Boolean(q.isCustom))
    : [];
  if (migratedCustom.length > 0) {
    safeWriteStorage(CUSTOM_QUESTIONS_KEY, migratedCustom);
  }
  return migratedCustom;
};

const SEEDED_MATERIALS: LearningMaterial[] = [
  {
    id: "mat-1",
    title: "Foundations of Arithmetic & Number Properties",
    subject: "Mathematics",
    level: "beginner",
    type: "Notes",
    summary: "Quick guide to prime numbers, square roots, percentages, and mental multiplication.",
    content:
      "A prime number has exactly two positive divisors: 1 and itself (e.g., 2, 3, 5, 7, 11, 17). Perfect squares like 81 = 9² help simplify square roots quickly. Break multiplications into friendly tens: 12 × 5 = (10 × 5) + (2 × 5) = 60. For percentages, remember 25% = 1/4 and 10% = 1/10.",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "mat-2",
    title: "Newton's Laws, Forces & Motion",
    subject: "Physics",
    level: "beginner",
    type: "PDF Guide",
    summary: "Core concepts of speed, force (Newtons), and potential vs kinetic energy.",
    content:
      "Force is measured in Newtons (N). Average speed equals total distance divided by total time. Stretched objects store elastic potential energy, which converts into kinetic energy (KE = ½mv²) when released. Ohm's Law connects voltage, current, and resistance via V = I × R.",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "mat-3",
    title: "Algorithms & Data Structures Primer",
    subject: "Computer Science",
    level: "advanced",
    type: "Practice Sheet",
    summary: "Compare Big-O complexities, Binary Search, Stacks (LIFO), and Hash Tables.",
    content:
      "Binary Search requires a sorted array and runs in O(log n) time by splitting the range in half each step. Stacks use Last-In, First-Out (LIFO) for function call frames and undo operations, while Queues use First-In, First-Out (FIFO). In-order traversal of a Binary Search Tree yields keys in ascending order.",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-03T10:00:00.000Z",
  },
  {
    id: "mat-4",
    title: "Acids, Bases, Moles & Bonding",
    subject: "Chemistry",
    level: "advanced",
    type: "Video Summary",
    summary: "Covalent electron sharing, mole calculations, and OIL RIG redox rules.",
    content:
      "Covalent bonds share valence electrons between non-metals. Use moles = mass / molar mass for stoichiometry. Remember OIL RIG: Oxidation Is Loss of electrons, Reduction Is Gain of electrons. Pure water at 25 °C has neutral pH 7.",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-04T10:00:00.000Z",
  },
  {
    id: "mat-5",
    title: "Cell Organelles, Photosynthesis & Mitosis",
    subject: "Biology",
    level: "beginner",
    type: "Notes",
    summary: "Essential cell structures, plant energy conversion, and cell division phases.",
    content:
      "Mitochondria generate ATP through cellular respiration. Green plants convert sunlight, water, and CO₂ into glucose via photosynthesis. During mitosis, sister chromatids separate in anaphase. RNA uses Uracil (U) instead of DNA's Thymine (T).",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-05T10:00:00.000Z",
  },
  {
    id: "mat-6",
    title: "Grammar, Rhetoric & Literary Devices",
    subject: "English Language",
    level: "advanced",
    type: "Notes",
    summary: "Master metaphors, subject-verb agreement, semicolons, and persuasive appeals.",
    content:
      "A metaphor equates two unlike things directly without 'like' or 'as'. Indefinite pronouns like 'neither' take singular verbs. Use a semicolon to join two closely related independent clauses. In rhetoric, Logos appeals to logic, Ethos to credibility, and Pathos to emotion.",
    uploadedBy: "Shadjohn Curriculum Team",
    createdAt: "2026-12-06T10:00:00.000Z",
  },
];

const SEEDED_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: "assign-1",
    title: "Weekly Mathematics Warmup",
    subject: "Mathematics",
    level: "beginner",
    dueDate: "2026-12-30",
    targetScore: 70,
    description: "Complete the Beginner Mathematics quiz and aim for at least 70%.",
    createdBy: "Grace Johnson",
    createdAt: "2026-12-10T09:00:00.000Z",
  },
  {
    id: "assign-2",
    title: "Physics Mechanics Mastery",
    subject: "Physics",
    level: "advanced",
    dueDate: "2026-12-31",
    targetScore: 60,
    description: "Review the Physics guide and test your knowledge in Advanced Physics.",
    createdBy: "Grace Johnson",
    createdAt: "2026-12-11T09:00:00.000Z",
  },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: "Shadjohn",
  allowRegistration: true,
  passThreshold: 50,
  defaultQuizMinutes: 10,
  enableCompetitions: true,
  announcementBanner: "",
};

// Question Bank (combines teacher custom questions + curated multi-subject bank)
export const getQuestionBank = (): BankQuestion[] => {
  const custom = getCustomQuestions().filter((q) =>
    isValidQuestion(toQuestionModel(q))
  );
  const seeded = BASE_QUESTIONS.map(toBankQuestion);
  return [...custom, ...seeded];
};

export const addQuestionToBank = (
  question: Omit<BankQuestion, "id" | "isCustom">
): BankQuestion => {
  const custom = getCustomQuestions();
  const created: BankQuestion = {
    ...question,
    id: createId(),
    isCustom: true,
  };
  safeWriteStorage(CUSTOM_QUESTIONS_KEY, [created, ...custom]);
  return created;
};

export const updateQuestionInBank = (
  questionId: string,
  updates: Partial<Omit<BankQuestion, "id" | "isCustom">>
): BankQuestion | null => {
  const custom = getCustomQuestions();
  let updatedItem: BankQuestion | null = null;
  const next = custom.map((q) => {
    if (q.id !== questionId) return q;
    updatedItem = { ...q, ...updates };
    return updatedItem;
  });
  if (updatedItem) {
    safeWriteStorage(CUSTOM_QUESTIONS_KEY, next);
  }
  return updatedItem;
};

export const deleteQuestionFromBank = (questionId: string): void => {
  const custom = getCustomQuestions().filter((q) => q.id !== questionId);
  safeWriteStorage(CUSTOM_QUESTIONS_KEY, custom);
};

export const getQuestionsForQuiz = (
  subject: string,
  level: string,
  limit = 10,
  shuffle = true
): BankQuestion[] => {
  const bankPool = getQuestionBank().map(toQuestionModel);
  const normalizedLevel: Difficulty =
    level.toLowerCase() === "advanced" ? "advanced" : "beginner";

  const selected = getQuizQuestions(
    subject,
    normalizedLevel,
    limit,
    bankPool,
    { shuffle, shuffleOptions: false }
  );

  return selected.map(toBankQuestion);
};

export const getSubjectQuestionStats = (
  subject: string
): { total: number; beginner: number; advanced: number } => {
  const bank = getQuestionBank().filter(
    (q) => q.subject.toLowerCase() === subject.toLowerCase()
  );
  return {
    total: bank.length,
    beginner: bank.filter((q) => q.level === "beginner").length,
    advanced: bank.filter((q) => q.level === "advanced").length,
  };
};

// Learning Materials
export const getLearningMaterials = (): LearningMaterial[] => {
  const saved = safeReadStorage<LearningMaterial[] | null>(MATERIALS_KEY, null);
  if (!Array.isArray(saved)) {
    safeWriteStorage(MATERIALS_KEY, SEEDED_MATERIALS);
    return SEEDED_MATERIALS;
  }
  return saved;
};

export const addLearningMaterial = (
  material: Omit<LearningMaterial, "id" | "createdAt">
): LearningMaterial => {
  const materials = getLearningMaterials();
  const created: LearningMaterial = {
    ...material,
    id: createId(),
    createdAt: new Date().toISOString(),
  };
  safeWriteStorage(MATERIALS_KEY, [created, ...materials]);
  return created;
};

export const deleteLearningMaterial = (id: string): void => {
  const materials = getLearningMaterials().filter((m) => m.id !== id);
  safeWriteStorage(MATERIALS_KEY, materials);
};

export const getCompletedMaterialIds = (userId?: string): string[] => {
  const effectiveId = resolveActiveUserId(userId);
  const key = getUserScopedKey(COMPLETED_MATERIALS_KEY, effectiveId);
  const scoped = safeReadStorage<string[]>(key, []);
  if (Array.isArray(scoped) && scoped.length > 0) return scoped;
  if (!effectiveId) {
    return safeReadStorage<string[]>(COMPLETED_MATERIALS_KEY, []);
  }
  return [];
};

export const toggleMaterialCompleted = (
  materialId: string,
  userId?: string
): string[] => {
  const effectiveId = resolveActiveUserId(userId);
  const key = getUserScopedKey(COMPLETED_MATERIALS_KEY, effectiveId);
  const current = getCompletedMaterialIds(effectiveId);
  const updated = current.includes(materialId)
    ? current.filter((id) => id !== materialId)
    : [...current, materialId];
  safeWriteStorage(key, updated);
  return updated;
};

// Assignments
export const getAssignments = (): AssignmentItem[] => {
  const saved = safeReadStorage<AssignmentItem[] | null>(ASSIGNMENTS_KEY, null);
  if (!Array.isArray(saved)) {
    safeWriteStorage(ASSIGNMENTS_KEY, SEEDED_ASSIGNMENTS);
    return SEEDED_ASSIGNMENTS;
  }
  return saved;
};

export const addAssignment = (
  assignment: Omit<AssignmentItem, "id" | "createdAt">
): AssignmentItem => {
  const list = getAssignments();
  const created: AssignmentItem = {
    ...assignment,
    id: createId(),
    createdAt: new Date().toISOString(),
  };
  safeWriteStorage(ASSIGNMENTS_KEY, [created, ...list]);
  return created;
};

export const deleteAssignment = (id: string): void => {
  const list = getAssignments().filter((item) => item.id !== id);
  safeWriteStorage(ASSIGNMENTS_KEY, list);
};

// Platform Settings
export const getPlatformSettings = (): PlatformSettings => {
  const saved = safeReadStorage<Partial<PlatformSettings> | null>(SETTINGS_KEY, null);
  if (!saved) return DEFAULT_PLATFORM_SETTINGS;
  return {
    ...DEFAULT_PLATFORM_SETTINGS,
    ...saved,
    platformName:
      !saved.platformName || saved.platformName === "QuizPlatform"
        ? "Shadjohn"
        : saved.platformName,
  };
};

export const savePlatformSettings = (settings: PlatformSettings): void => {
  safeWriteStorage(SETTINGS_KEY, settings);
};

// Users Directory
export interface ManagedUserRecord {
  id: string;
  name: string;
  email: string;
  role: userRole;
  status: UserStatus;
  bio?: string;
  gradeLevel?: string;
  learningGoal?: string;
  createdAt: string;
  updatedAt: string;
}

const SEEDED_USERS: ManagedUserRecord[] = [
  {
    id: "seed-admin-1",
    name: "Platform Admin",
    email: "admin@shadjohn.local",
    role: "admin",
    status: "active",
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "seed-teacher-1",
    name: "Grace Johnson",
    email: "teacher@shadjohn.local",
    role: "teacher",
    status: "active",
    createdAt: "2026-12-02T08:00:00.000Z",
    updatedAt: "2026-12-02T08:00:00.000Z",
  },
  {
    id: "seed-student-1",
    name: "Samuel Ade",
    email: "student@shadjohn.local",
    role: "student",
    status: "active",
    gradeLevel: "SS2",
    learningGoal: "Score 85%+ across Science & Math quizzes",
    createdAt: "2026-12-03T08:00:00.000Z",
    updatedAt: "2026-12-03T08:00:00.000Z",
  },
];

export const getManagedUsers = (): ManagedUserRecord[] => {
  const saved = safeReadStorage<ManagedUserRecord[] | null>(USERS_KEY, null);
  if (!Array.isArray(saved)) {
    safeWriteStorage(USERS_KEY, SEEDED_USERS);
    return SEEDED_USERS;
  }
  return saved;
};

export const saveManagedUsers = (users: ManagedUserRecord[]): void => {
  safeWriteStorage(USERS_KEY, users);
};

export const upsertManagedUser = (user: User): ManagedUserRecord => {
  const users = getManagedUsers();
  const existing = users.find(
    (u) => u.email.toLowerCase() === user.email.toLowerCase()
  );

  if (existing) {
    const updated: ManagedUserRecord = {
      ...existing,
      name: user.name,
      role: user.role,
      bio: user.bio ?? existing.bio,
      gradeLevel: user.gradeLevel ?? existing.gradeLevel,
      learningGoal: user.learningGoal ?? existing.learningGoal,
      updatedAt: new Date().toISOString(),
    };
    saveManagedUsers(
      users.map((u) => (u.id === existing.id ? updated : u))
    );
    return updated;
  }

  const created: ManagedUserRecord = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status ?? "active",
    bio: user.bio,
    gradeLevel: user.gradeLevel,
    learningGoal: user.learningGoal,
    createdAt:
      user.createdAt instanceof Date
        ? user.createdAt.toISOString()
        : String(user.createdAt),
    updatedAt: new Date().toISOString(),
  };
  saveManagedUsers([created, ...users]);
  return created;
};
