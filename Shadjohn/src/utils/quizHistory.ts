
export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  subject: string;
  level: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  date: string;
  questions: QuizQuestion[];
  answers: Record<number, number>;
}

const STORAGE_KEY = "quizplatform_history";

// Retrieve saved quiz attempts
export const getQuizHistory = (): QuizAttempt[] => {
  const savedHistory = localStorage.getItem(STORAGE_KEY);

  if (!savedHistory) {
    return [];
  }

  try {
    return JSON.parse(savedHistory) as QuizAttempt[];
  } catch {
    return [];
  }
};

// Save a new quiz attempt
export const saveQuizAttempt = (attempt: QuizAttempt): void => {
  const history = getQuizHistory();

  const updatedHistory = [attempt, ...history];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedHistory)
  );
};
