export type Difficulty = "beginner" | "advanced";

export interface Question {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  learningTip?: string;
  createdBy?: string;
  isCustom?: boolean;
}

export type SubjectCategory =
  | "STEM"
  | "Languages & Humanities"
  | "Social Sciences"
  | "General";

export interface SubjectInfo {
  id: string;
  name: string;
  category: SubjectCategory;
  shortDescription: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  featured?: boolean;
}

export interface QuizAttempt {
  id: string;
  userId?: string;
  subject: string;
  level: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  date: string;
  timeSpentSeconds?: number;
  questions: Question[] | Array<{
    id?: string;
    subject?: string;
    topic?: string;
    difficulty?: Difficulty;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    learningTip?: string;
  }>;
  answers: Record<number, number>;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  iconName:
    | "sparkles"
    | "award"
    | "flame"
    | "compass"
    | "trophy"
    | "trending-up"
    | "book-open"
    | "zap";
  xpReward: number;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface LearningLevelInfo {
  name: string;
  minXp: number;
  nextXp: number | null;
}

export interface GamificationProfile {
  xp: number;
  level: LearningLevelInfo;
  nextLevelName: string | null;
  progressToNextLevel: number;
  streakDays: number;
  weeklyGoal: number;
  weeklyCompleted: number;
  unlockedIds: string[];
  unlockedMap: Record<string, string>;
}
