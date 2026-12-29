import type { QuizQuestion } from "./quizHistory";
import type { User, userRole, UserStatus } from "../types/user";

export type QuizLevel = "beginner" | "advanced";

export const SUBJECTS = [
  "Mathematics",
  "English Language",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
] as const;

export interface BankQuestion extends QuizQuestion {
  id: string;
  subject: string;
  level: QuizLevel;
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

const QUESTION_BANK_KEY = "quizplatform_question_bank";
const MATERIALS_KEY = "quizplatform_materials";
const COMPLETED_MATERIALS_KEY = "quizplatform_completed_materials";
const ASSIGNMENTS_KEY = "quizplatform_assignments";
const SETTINGS_KEY = "quizplatform_settings";
const USERS_KEY = "quizplatform_users";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const SEEDED_QUESTIONS: BankQuestion[] = [
  // Mathematics - Beginner
  {
    id: "math-b-1",
    subject: "Mathematics",
    level: "beginner",
    question: "What is 15 + 25?",
    options: ["30", "35", "40", "45"],
    correctAnswer: 2,
    explanation: "Adding 15 and 25 gives 40.",
  },
  {
    id: "math-b-2",
    subject: "Mathematics",
    level: "beginner",
    question: "What is 12 × 5?",
    options: ["50", "55", "60", "65"],
    correctAnswer: 2,
    explanation: "12 multiplied by 5 equals 60.",
  },
  {
    id: "math-b-3",
    subject: "Mathematics",
    level: "beginner",
    question: "What is the square root of 81?",
    options: ["7", "8", "9", "10"],
    correctAnswer: 2,
    explanation: "9 × 9 = 81, so √81 = 9.",
  },
  {
    id: "math-b-4",
    subject: "Mathematics",
    level: "beginner",
    question: "Which of these numbers is a prime number?",
    options: ["9", "15", "17", "21"],
    correctAnswer: 2,
    explanation: "17 is only divisible by 1 and itself.",
  },
  {
    id: "math-b-5",
    subject: "Mathematics",
    level: "beginner",
    question: "What is 100 divided by 4?",
    options: ["20", "25", "30", "40"],
    correctAnswer: 1,
    explanation: "100 ÷ 4 = 25.",
  },
  // Mathematics - Advanced
  {
    id: "math-a-1",
    subject: "Mathematics",
    level: "advanced",
    question: "If 3x + 7 = 22, what is the value of x?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 2,
    explanation: "Subtract 7 from both sides: 3x = 15, then divide by 3 to get x = 5.",
  },
  {
    id: "math-a-2",
    subject: "Mathematics",
    level: "advanced",
    question: "What is the derivative of f(x) = 4x³?",
    options: ["4x²", "12x²", "12x³", "8x²"],
    correctAnswer: 1,
    explanation: "By the power rule, d/dx(4x³) = 4 × 3x² = 12x².",
  },
  {
    id: "math-a-3",
    subject: "Mathematics",
    level: "advanced",
    question: "In a right triangle with legs 6 cm and 8 cm, what is the hypotenuse?",
    options: ["9 cm", "10 cm", "12 cm", "14 cm"],
    correctAnswer: 1,
    explanation: "By Pythagoras' theorem, √(6² + 8²) = √(36 + 64) = √100 = 10 cm.",
  },
  {
    id: "math-a-4",
    subject: "Mathematics",
    level: "advanced",
    question: "What is log₁₀(1000)?",
    options: ["2", "3", "4", "10"],
    correctAnswer: 1,
    explanation: "10³ = 1000, therefore log₁₀(1000) = 3.",
  },
  // English Language - Beginner
  {
    id: "eng-b-1",
    subject: "English Language",
    level: "beginner",
    question: "Which word is a synonym for 'Happy'?",
    options: ["Sad", "Joyful", "Angry", "Tired"],
    correctAnswer: 1,
    explanation: "'Joyful' means feeling or expressing great happiness.",
  },
  {
    id: "eng-b-2",
    subject: "English Language",
    level: "beginner",
    question: "Identify the noun in the sentence: 'The clever fox jumped swiftly.'",
    options: ["clever", "fox", "jumped", "swiftly"],
    correctAnswer: 1,
    explanation: "'Fox' is the naming word (noun), while 'clever' is an adjective and 'swiftly' is an adverb.",
  },
  {
    id: "eng-b-3",
    subject: "English Language",
    level: "beginner",
    question: "Choose the correct plural form of 'Child':",
    options: ["Childs", "Childrens", "Children", "Childes"],
    correctAnswer: 2,
    explanation: "'Children' is the irregular plural form of 'child'.",
  },
  {
    id: "eng-b-4",
    subject: "English Language",
    level: "beginner",
    question: "Which punctuation mark ends an interrogative sentence?",
    options: ["Period (.)", "Comma (,)", "Question mark (?)", "Colon (:)"],
    correctAnswer: 2,
    explanation: "Questions (interrogative sentences) end with a question mark (?).",
  },
  // English Language - Advanced
  {
    id: "eng-a-1",
    subject: "English Language",
    level: "advanced",
    question: "Which figure of speech is used in 'The classroom was a zoo'?",
    options: ["Simile", "Metaphor", "Personification", "Alliteration"],
    correctAnswer: 1,
    explanation: "It directly equates the classroom to a zoo without using 'like' or 'as', making it a metaphor.",
  },
  {
    id: "eng-a-2",
    subject: "English Language",
    level: "advanced",
    question: "Select the grammatically correct sentence:",
    options: [
      "Neither of the students have submitted their work.",
      "Neither of the students has submitted their work.",
      "Neither of the students are submitting.",
      "Neither of the student has submitted.",
    ],
    correctAnswer: 1,
    explanation: "'Neither' is singular and takes the singular verb 'has'.",
  },
  {
    id: "eng-a-3",
    subject: "English Language",
    level: "advanced",
    question: "What does the word 'ubiquitous' mean?",
    options: ["Rare and hidden", "Present everywhere", "Extremely loud", "Temporarily absent"],
    correctAnswer: 1,
    explanation: "'Ubiquitous' describes something found everywhere at the same time.",
  },
  // Physics - Beginner
  {
    id: "phy-b-1",
    subject: "Physics",
    level: "beginner",
    question: "What is the SI unit of force?",
    options: ["Joule", "Watt", "Newton", "Pascal"],
    correctAnswer: 2,
    explanation: "Force is measured in Newtons (N), named after Sir Isaac Newton.",
  },
  {
    id: "phy-b-2",
    subject: "Physics",
    level: "beginner",
    question: "If a car travels 120 km in 2 hours, what is its average speed?",
    options: ["40 km/h", "60 km/h", "80 km/h", "240 km/h"],
    correctAnswer: 1,
    explanation: "Average speed = distance / time = 120 km / 2 h = 60 km/h.",
  },
  {
    id: "phy-b-3",
    subject: "Physics",
    level: "beginner",
    question: "Which form of energy is stored in a stretched rubber band?",
    options: ["Kinetic energy", "Elastic potential energy", "Thermal energy", "Nuclear energy"],
    correctAnswer: 1,
    explanation: "Deforming an elastic object stores elastic potential energy.",
  },
  {
    id: "phy-b-4",
    subject: "Physics",
    level: "beginner",
    question: "What instrument is used to measure electric current?",
    options: ["Voltmeter", "Ammeter", "Thermometer", "Barometer"],
    correctAnswer: 1,
    explanation: "An ammeter measures electric current in amperes.",
  },
  // Physics - Advanced
  {
    id: "phy-a-1",
    subject: "Physics",
    level: "advanced",
    question: "According to Ohm's Law, if V = 24 V and R = 6 Ω, what is the current I?",
    options: ["2 A", "4 A", "6 A", "144 A"],
    correctAnswer: 1,
    explanation: "I = V / R = 24 V / 6 Ω = 4 A.",
  },
  {
    id: "phy-a-2",
    subject: "Physics",
    level: "advanced",
    question: "What is the kinetic energy of a 2 kg object moving at 5 m/s?",
    options: ["10 J", "20 J", "25 J", "50 J"],
    correctAnswer: 2,
    explanation: "KE = ½mv² = 0.5 × 2 × 5² = 25 J.",
  },
  {
    id: "phy-a-3",
    subject: "Physics",
    level: "advanced",
    question: "Which phenomenon proves that light has transverse wave properties?",
    options: ["Refraction", "Polarization", "Reflection", "Dispersion"],
    correctAnswer: 1,
    explanation: "Only transverse waves can be polarized.",
  },
  // Chemistry - Beginner
  {
    id: "chem-b-1",
    subject: "Chemistry",
    level: "beginner",
    question: "What is the chemical symbol for Water?",
    options: ["CO₂", "H₂O", "O₂", "NaCl"],
    correctAnswer: 1,
    explanation: "A water molecule consists of two hydrogen atoms and one oxygen atom (H₂O).",
  },
  {
    id: "chem-b-2",
    subject: "Chemistry",
    level: "beginner",
    question: "Which subatomic particle carries a negative charge?",
    options: ["Proton", "Neutron", "Electron", "Nucleus"],
    correctAnswer: 2,
    explanation: "Electrons have a negative charge, protons are positive, and neutrons are neutral.",
  },
  {
    id: "chem-b-3",
    subject: "Chemistry",
    level: "beginner",
    question: "On the pH scale, a neutral solution such as pure water has a pH of:",
    options: ["0", "5", "7", "14"],
    correctAnswer: 2,
    explanation: "pH 7 is neutral; below 7 is acidic and above 7 is basic/alkaline.",
  },
  // Chemistry - Advanced
  {
    id: "chem-a-1",
    subject: "Chemistry",
    level: "advanced",
    question: "What type of bond is formed by the sharing of electron pairs between atoms?",
    options: ["Ionic bond", "Covalent bond", "Metallic bond", "Hydrogen bond"],
    correctAnswer: 1,
    explanation: "Covalent bonds form when atoms share pairs of valence electrons.",
  },
  {
    id: "chem-a-2",
    subject: "Chemistry",
    level: "advanced",
    question: "How many moles are in 44 g of CO₂ (Molar mass = 44 g/mol)?",
    options: ["0.5 mol", "1 mol", "2 mol", "44 mol"],
    correctAnswer: 1,
    explanation: "Moles = mass / molar mass = 44 g / 44 g/mol = 1 mol.",
  },
  {
    id: "chem-a-3",
    subject: "Chemistry",
    level: "advanced",
    question: "In a redox reaction, oxidation is defined as:",
    options: ["Gain of electrons", "Loss of electrons", "Gain of protons", "Loss of neutrons"],
    correctAnswer: 1,
    explanation: "OIL RIG: Oxidation Is Loss of electrons, Reduction Is Gain of electrons.",
  },
  // Biology - Beginner
  {
    id: "bio-b-1",
    subject: "Biology",
    level: "beginner",
    question: "Which organelle is known as the powerhouse of the cell?",
    options: ["Nucleus", "Ribosome", "Mitochondrion", "Golgi apparatus"],
    correctAnswer: 2,
    explanation: "Mitochondria generate ATP energy through cellular respiration.",
  },
  {
    id: "bio-b-2",
    subject: "Biology",
    level: "beginner",
    question: "What process do green plants use to make food from sunlight?",
    options: ["Respiration", "Photosynthesis", "Transpiration", "Fermentation"],
    correctAnswer: 1,
    explanation: "Photosynthesis converts sunlight, water, and CO₂ into glucose and oxygen.",
  },
  {
    id: "bio-b-3",
    subject: "Biology",
    level: "beginner",
    question: "Which blood cells help fight infections in the body?",
    options: ["Red blood cells", "White blood cells", "Platelets", "Plasma"],
    correctAnswer: 1,
    explanation: "White blood cells (leukocytes) are key defenders in the immune system.",
  },
  // Biology - Advanced
  {
    id: "bio-a-1",
    subject: "Biology",
    level: "advanced",
    question: "During which phase of mitosis do sister chromatids separate to opposite poles?",
    options: ["Prophase", "Metaphase", "Anaphase", "Telophase"],
    correctAnswer: 2,
    explanation: "In anaphase, spindle fibers pull sister chromatids apart toward opposite poles.",
  },
  {
    id: "bio-a-2",
    subject: "Biology",
    level: "advanced",
    question: "Which nitrogenous base is found in RNA but not in DNA?",
    options: ["Adenine", "Cytosine", "Guanine", "Uracil"],
    correctAnswer: 3,
    explanation: "RNA contains Uracil (U) instead of Thymine (T).",
  },
  // Computer Science - Beginner
  {
    id: "cs-b-1",
    subject: "Computer Science",
    level: "beginner",
    question: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Core Processing User",
    ],
    correctAnswer: 0,
    explanation: "CPU stands for Central Processing Unit, the primary processor of a computer.",
  },
  {
    id: "cs-b-2",
    subject: "Computer Science",
    level: "beginner",
    question: "Which number system uses only 0 and 1?",
    options: ["Decimal", "Octal", "Binary", "Hexadecimal"],
    correctAnswer: 2,
    explanation: "Binary is base-2 and uses only the digits 0 and 1.",
  },
  {
    id: "cs-b-3",
    subject: "Computer Science",
    level: "beginner",
    question: "Which HTML tag is used to create a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    correctAnswer: 1,
    explanation: "The <a> (anchor) tag defines a hyperlink in HTML.",
  },
  // Computer Science - Advanced
  {
    id: "cs-a-1",
    subject: "Computer Science",
    level: "advanced",
    question: "What is the average time complexity of Binary Search on a sorted array?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctAnswer: 1,
    explanation: "Binary search halves the search space each step, giving O(log n) time.",
  },
  {
    id: "cs-a-2",
    subject: "Computer Science",
    level: "advanced",
    question: "Which data structure follows Last-In, First-Out (LIFO) order?",
    options: ["Queue", "Stack", "Linked List", "Hash Table"],
    correctAnswer: 1,
    explanation: "A Stack pushes and pops elements from the top, following LIFO order.",
  },
];

const SEEDED_MATERIALS: LearningMaterial[] = [
  {
    id: "mat-1",
    title: "Foundations of Arithmetic & Number Properties",
    subject: "Mathematics",
    level: "beginner",
    type: "Notes",
    summary: "Quick guide to prime numbers, square roots, and mental multiplication.",
    content:
      "A prime number has exactly two positive divisors: 1 and itself (e.g., 2, 3, 5, 7, 11, 17). Perfect squares like 81 = 9² help simplify square roots quickly. Break multiplications into friendly tens: 12 × 5 = (10 × 5) + (2 × 5) = 60.",
    uploadedBy: "Platform Curriculum Team",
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
      "Force is measured in Newtons (N). Average speed equals total distance divided by total time. Stretched objects store elastic potential energy, which converts into kinetic energy when released.",
    uploadedBy: "Platform Curriculum Team",
    createdAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "mat-3",
    title: "Algorithms & Data Structures Primer",
    subject: "Computer Science",
    level: "advanced",
    type: "Practice Sheet",
    summary: "Compare Big-O complexities, Binary Search, Stacks (LIFO), and Queues (FIFO).",
    content:
      "Binary Search requires a sorted array and runs in O(log n) time by splitting the range in half each step. Stacks use Last-In, First-Out (LIFO) for function call frames and undo stacks.",
    uploadedBy: "Platform Curriculum Team",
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
      "Covalent bonds share valence electrons between non-metals. Use moles = mass / molar mass for stoichiometry. Remember OIL RIG: Oxidation Is Loss of electrons, Reduction Is Gain of electrons.",
    uploadedBy: "Platform Curriculum Team",
    createdAt: "2026-12-04T10:00:00.000Z",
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
    createdBy: "Default Teacher",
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
    createdBy: "Default Teacher",
    createdAt: "2026-12-11T09:00:00.000Z",
  },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: "QuizPlatform",
  allowRegistration: true,
  passThreshold: 50,
  defaultQuizMinutes: 10,
  enableCompetitions: true,
  announcementBanner: "",
};

// Question Bank
export const getQuestionBank = (): BankQuestion[] => {
  const saved = localStorage.getItem(QUESTION_BANK_KEY);
  if (!saved) {
    localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(SEEDED_QUESTIONS));
    return SEEDED_QUESTIONS;
  }
  try {
    const parsed = JSON.parse(saved) as BankQuestion[];
    return parsed.length > 0 ? parsed : SEEDED_QUESTIONS;
  } catch {
    return SEEDED_QUESTIONS;
  }
};

export const addQuestionToBank = (
  question: Omit<BankQuestion, "id" | "isCustom">
): BankQuestion => {
  const bank = getQuestionBank();
  const created: BankQuestion = {
    ...question,
    id: createId(),
    isCustom: true,
  };
  localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify([created, ...bank]));
  return created;
};

export const deleteQuestionFromBank = (questionId: string): void => {
  const bank = getQuestionBank().filter((q) => q.id !== questionId);
  localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(bank));
};

export const getQuestionsForQuiz = (
  subject: string,
  level: string
): BankQuestion[] => {
  const bank = getQuestionBank();
  const exact = bank.filter(
    (q) =>
      q.subject.toLowerCase() === subject.toLowerCase() &&
      q.level.toLowerCase() === level.toLowerCase()
  );
  if (exact.length > 0) return exact;

  const bySubject = bank.filter(
    (q) => q.subject.toLowerCase() === subject.toLowerCase()
  );
  if (bySubject.length > 0) return bySubject;

  return bank.slice(0, 5);
};

// Learning Materials
export const getLearningMaterials = (): LearningMaterial[] => {
  const saved = localStorage.getItem(MATERIALS_KEY);
  if (!saved) {
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(SEEDED_MATERIALS));
    return SEEDED_MATERIALS;
  }
  try {
    return JSON.parse(saved) as LearningMaterial[];
  } catch {
    return SEEDED_MATERIALS;
  }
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
  localStorage.setItem(MATERIALS_KEY, JSON.stringify([created, ...materials]));
  return created;
};

export const deleteLearningMaterial = (id: string): void => {
  const materials = getLearningMaterials().filter((m) => m.id !== id);
  localStorage.setItem(MATERIALS_KEY, JSON.stringify(materials));
};

export const getCompletedMaterialIds = (): string[] => {
  const saved = localStorage.getItem(COMPLETED_MATERIALS_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved) as string[];
  } catch {
    return [];
  }
};

export const toggleMaterialCompleted = (materialId: string): string[] => {
  const current = getCompletedMaterialIds();
  const updated = current.includes(materialId)
    ? current.filter((id) => id !== materialId)
    : [...current, materialId];
  localStorage.setItem(COMPLETED_MATERIALS_KEY, JSON.stringify(updated));
  return updated;
};

// Assignments
export const getAssignments = (): AssignmentItem[] => {
  const saved = localStorage.getItem(ASSIGNMENTS_KEY);
  if (!saved) {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(SEEDED_ASSIGNMENTS));
    return SEEDED_ASSIGNMENTS;
  }
  try {
    return JSON.parse(saved) as AssignmentItem[];
  } catch {
    return SEEDED_ASSIGNMENTS;
  }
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
  localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify([created, ...list]));
  return created;
};

export const deleteAssignment = (id: string): void => {
  const list = getAssignments().filter((item) => item.id !== id);
  localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list));
};

// Platform Settings
export const getPlatformSettings = (): PlatformSettings => {
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (!saved) return DEFAULT_PLATFORM_SETTINGS;
  try {
    return { ...DEFAULT_PLATFORM_SETTINGS, ...(JSON.parse(saved) as Partial<PlatformSettings>) };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
};

export const savePlatformSettings = (settings: PlatformSettings): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// Users Directory (Module 9)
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
    email: "admin@quizplatform.local",
    role: "admin",
    status: "active",
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "seed-teacher-1",
    name: "Grace Johnson",
    email: "teacher@quizplatform.local",
    role: "teacher",
    status: "active",
    createdAt: "2026-12-02T08:00:00.000Z",
    updatedAt: "2026-12-02T08:00:00.000Z",
  },
  {
    id: "seed-student-1",
    name: "Samuel Ade",
    email: "student@quizplatform.local",
    role: "student",
    status: "active",
    gradeLevel: "SS2",
    learningGoal: "Score 85%+ across Science & Math quizzes",
    createdAt: "2026-12-03T08:00:00.000Z",
    updatedAt: "2026-12-03T08:00:00.000Z",
  },
];

export const getManagedUsers = (): ManagedUserRecord[] => {
  const saved = localStorage.getItem(USERS_KEY);
  if (!saved) {
    localStorage.setItem(USERS_KEY, JSON.stringify(SEEDED_USERS));
    return SEEDED_USERS;
  }
  try {
    return JSON.parse(saved) as ManagedUserRecord[];
  } catch {
    return SEEDED_USERS;
  }
};

export const saveManagedUsers = (users: ManagedUserRecord[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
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
    createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : String(user.createdAt),
    updatedAt: new Date().toISOString(),
  };
  saveManagedUsers([created, ...users]);
  return created;
};
