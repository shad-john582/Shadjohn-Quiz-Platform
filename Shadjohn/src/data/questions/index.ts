import type { Difficulty, Question } from "../../types/quiz";
import { MATHEMATICS_QUESTIONS } from "./mathematics";
import { ENGLISH_QUESTIONS } from "./english";
import { PHYSICS_QUESTIONS } from "./physics";
import { CHEMISTRY_QUESTIONS } from "./chemistry";
import { BIOLOGY_QUESTIONS } from "./biology";
import { COMPUTER_SCIENCE_QUESTIONS } from "./computerScience";
import { GENERAL_KNOWLEDGE_QUESTIONS } from "./generalKnowledge";
import { HUMANITIES_SOCIAL_QUESTIONS } from "./humanitiesAndSocial";

export const BASE_QUESTIONS: Question[] = [
  ...MATHEMATICS_QUESTIONS,
  ...ENGLISH_QUESTIONS,
  ...PHYSICS_QUESTIONS,
  ...CHEMISTRY_QUESTIONS,
  ...BIOLOGY_QUESTIONS,
  ...COMPUTER_SCIENCE_QUESTIONS,
  ...GENERAL_KNOWLEDGE_QUESTIONS,
  ...HUMANITIES_SOCIAL_QUESTIONS,
];

/**
 * Validate that a question has non-empty text, at least 2 options, and a valid correctAnswer index.
 */
export const isValidQuestion = (question: Question): boolean => {
  if (!question || typeof question.question !== "string" || !question.question.trim()) {
    return false;
  }
  if (!Array.isArray(question.options) || question.options.length < 2) {
    return false;
  }
  if (
    typeof question.correctAnswer !== "number" ||
    question.correctAnswer < 0 ||
    question.correctAnswer >= question.options.length
  ) {
    return false;
  }
  return true;
};

/**
 * Returns a shuffled copy of the input array without mutating the original.
 */
export const shuffleQuestions = <T>(items: readonly T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Shuffles a question's answer options while accurately remapping correctAnswer.
 */
export const shuffleQuestionOptions = (question: Question): Question => {
  if (!isValidQuestion(question)) return question;

  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctAnswer,
  }));
  const shuffled = shuffleQuestions(indexed);
  const nextCorrect = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: shuffled.map((item) => item.text),
    correctAnswer: nextCorrect >= 0 ? nextCorrect : question.correctAnswer,
  };
};

export const getQuestionsBySubject = (
  subject: string,
  pool: readonly Question[] = BASE_QUESTIONS
): Question[] => {
  const normalized = subject.trim().toLowerCase();
  if (!normalized) return [];
  return pool.filter(
    (q) => isValidQuestion(q) && q.subject.trim().toLowerCase() === normalized
  );
};

export const getQuestionsByDifficulty = (
  difficulty: Difficulty,
  pool: readonly Question[] = BASE_QUESTIONS
): Question[] => {
  return pool.filter(
    (q) => isValidQuestion(q) && q.difficulty === difficulty
  );
};

export const getQuizQuestions = (
  subject: string,
  difficulty: Difficulty,
  limit = 10,
  pool: readonly Question[] = BASE_QUESTIONS,
  options?: { shuffle?: boolean; shuffleOptions?: boolean }
): Question[] => {
  const bySubject = getQuestionsBySubject(subject, pool);
  const exact = bySubject.filter((q) => q.difficulty === difficulty);

  const selected = exact.length > 0 ? exact : [];
  if (selected.length === 0) return [];

  const ordered = options?.shuffle === false ? [...selected] : shuffleQuestions(selected);
  const sliced = ordered.slice(0, Math.max(1, limit));

  return options?.shuffleOptions
    ? sliced.map((q) => shuffleQuestionOptions(q))
    : sliced;
};
