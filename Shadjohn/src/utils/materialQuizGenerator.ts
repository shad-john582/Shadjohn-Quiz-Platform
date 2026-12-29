import type { QuizQuestion } from "./quizHistory";

export interface StudentUploadedMaterial {
  id: string;
  title: string;
  subject: string;
  content: string;
  fileName?: string;
  questions: QuizQuestion[];
  lastScore?: number;
  lastTotal?: number;
  lastPercentage?: number;
  lastAttemptedAt?: string;
  createdAt: string;
}

const STORAGE_KEY = "quizplatform_student_materials";

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "among", "because", "before",
  "being", "below", "between", "could", "during", "every", "first", "found",
  "from", "great", "having", "hence", "here", "however", "into", "itself",
  "large", "later", "least", "makes", "many", "might", "more", "most", "much",
  "must", "never", "other", "often", "only", "over", "same", "several",
  "should", "since", "small", "some", "still", "such", "than", "that", "their",
  "them", "then", "there", "these", "they", "thing", "things", "this", "those",
  "through", "under", "until", "using", "very", "water", "well", "were", "what",
  "when", "where", "which", "while", "with", "within", "without", "would",
  "your",
]);

const FALLBACK_TERMS = [
  "concept", "energy", "process", "system", "method", "result",
  "factor", "structure", "value", "theory", "pattern", "function",
];

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const extractKeywords = (text: string): string[] => {
  const words = text.match(/[A-Za-z0-9]{4,}/g) ?? [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of words) {
    const lower = raw.toLowerCase();
    if (STOPWORDS.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    result.push(raw);
  }
  return result;
};

const shuffleWithCorrect = (
  correct: string,
  distractors: string[],
  seed: number
): { options: string[]; correctAnswer: number } => {
  const uniqueDistractors = distractors
    .filter((d) => d.toLowerCase() !== correct.toLowerCase())
    .slice(0, 3);

  for (const fallback of FALLBACK_TERMS) {
    if (uniqueDistractors.length >= 3) break;
    if (
      fallback.toLowerCase() !== correct.toLowerCase() &&
      !uniqueDistractors.some((d) => d.toLowerCase() === fallback.toLowerCase())
    ) {
      uniqueDistractors.push(fallback);
    }
  }

  const options = [correct, ...uniqueDistractors.slice(0, 3)];
  const targetIndex = seed % 4;
  if (targetIndex !== 0) {
    const temp = options[0];
    options[0] = options[targetIndex];
    options[targetIndex] = temp;
  }

  return {
    options,
    correctAnswer: targetIndex,
  };
};

export const generateQuestionsFromText = (
  title: string,
  subject: string,
  rawContent: string
): QuizQuestion[] => {
  const cleaned = rawContent.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const sentences = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20);

  const allKeywords = extractKeywords(cleaned);
  const targetSentences =
    sentences.length > 0 ? sentences.slice(0, 5) : [cleaned];

  const generated: QuizQuestion[] = [];

  targetSentences.forEach((sentence, idx) => {
    const sentenceKeywords = extractKeywords(sentence);
    const chosenKeyword =
      sentenceKeywords[0] ??
      allKeywords[idx % Math.max(allKeywords.length, 1)] ??
      title.split(/\s+/)[0] ??
      subject;

    const blankedSentence = sentence.replace(
      new RegExp(`\\b${chosenKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`),
      "_____"
    );

    const distractorPool = allKeywords.filter(
      (kw) => kw.toLowerCase() !== chosenKeyword.toLowerCase()
    );

    const { options, correctAnswer } = shuffleWithCorrect(
      chosenKeyword,
      distractorPool.slice(idx, idx + 5).concat(distractorPool),
      idx + chosenKeyword.length
    );

    generated.push({
      question:
        blankedSentence !== sentence
          ? `Fill in the blank based on "${title}": ${blankedSentence}`
          : `Which key term is highlighted in this section of "${title}": "${sentence.slice(0, 120)}${sentence.length > 120 ? "..." : ""}"?`,
      options,
      correctAnswer,
      explanation: `From your uploaded material: "${sentence}"`,
    });
  });

  if (generated.length === 1) {
    const firstSentence = targetSentences[0];
    generated.push({
      question: `Which subject does your uploaded reading material "${title}" focus on?`,
      options: [
        subject,
        subject === "Mathematics" ? "Biology" : "Mathematics",
        subject === "Physics" ? "Chemistry" : "Physics",
        subject === "Computer Science" ? "English Language" : "Computer Science",
      ],
      correctAnswer: 0,
      explanation: `This material was uploaded under ${subject}: "${firstSentence.slice(0, 120)}"`,
    });
  }

  return generated;
};

export const getStudentMaterials = (): StudentUploadedMaterial[] => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved) as StudentUploadedMaterial[];
  } catch {
    return [];
  }
};

export const saveStudentMaterials = (
  materials: StudentUploadedMaterial[]
): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
};

export const addStudentMaterial = (input: {
  title: string;
  subject: string;
  content: string;
  fileName?: string;
}): StudentUploadedMaterial => {
  const questions = generateQuestionsFromText(
    input.title,
    input.subject,
    input.content
  );
  const created: StudentUploadedMaterial = {
    id: createId(),
    title: input.title.trim(),
    subject: input.subject,
    content: input.content.trim(),
    fileName: input.fileName,
    questions,
    createdAt: new Date().toISOString(),
  };
  const existing = getStudentMaterials();
  saveStudentMaterials([created, ...existing]);
  return created;
};

export const updateStudentMaterialResult = (
  materialId: string,
  score: number,
  total: number,
  percentage: number
): void => {
  const updated = getStudentMaterials().map((item) =>
    item.id === materialId
      ? {
          ...item,
          lastScore: score,
          lastTotal: total,
          lastPercentage: percentage,
          lastAttemptedAt: new Date().toISOString(),
        }
      : item
  );
  saveStudentMaterials(updated);
};

export const deleteStudentMaterial = (materialId: string): void => {
  const updated = getStudentMaterials().filter((item) => item.id !== materialId);
  saveStudentMaterials(updated);
};
