import type { SubjectInfo } from "../types/quiz";

export const SUBJECT_CATALOG: SubjectInfo[] = [
  {
    id: "mathematics",
    name: "Mathematics",
    category: "STEM",
    shortDescription:
      "Build fluency across arithmetic, algebra, geometry, logarithms, and introductory calculus.",
    accentColor: "#2563EB",
    badgeBg: "bg-blue-50 dark:bg-blue-950/60",
    badgeText: "text-blue-700 dark:text-blue-300",
    featured: true,
  },
  {
    id: "english-language",
    name: "English Language",
    category: "Languages & Humanities",
    shortDescription:
      "Strengthen grammar, vocabulary, literary devices, comprehension, and precise writing.",
    accentColor: "#7C3AED",
    badgeBg: "bg-violet-50 dark:bg-violet-950/60",
    badgeText: "text-violet-700 dark:text-violet-300",
    featured: true,
  },
  {
    id: "physics",
    name: "Physics",
    category: "STEM",
    shortDescription:
      "Explore forces, kinematics, energy conservation, electricity, waves, and optics.",
    accentColor: "#0284C7",
    badgeBg: "bg-sky-50 dark:bg-sky-950/60",
    badgeText: "text-sky-700 dark:text-sky-300",
    featured: true,
  },
  {
    id: "chemistry",
    name: "Chemistry",
    category: "STEM",
    shortDescription:
      "Master atomic structure, chemical bonding, pH, stoichiometry, and redox reactions.",
    accentColor: "#059669",
    badgeBg: "bg-emerald-50 dark:bg-emerald-950/60",
    badgeText: "text-emerald-700 dark:text-emerald-300",
    featured: true,
  },
  {
    id: "biology",
    name: "Biology",
    category: "STEM",
    shortDescription:
      "Understand cells, genetics, photosynthesis, human physiology, and ecosystems.",
    accentColor: "#16A34A",
    badgeBg: "bg-green-50 dark:bg-green-950/60",
    badgeText: "text-green-700 dark:text-green-300",
    featured: true,
  },
  {
    id: "computer-science",
    name: "Computer Science",
    category: "STEM",
    shortDescription:
      "Learn hardware fundamentals, binary logic, web standards, data structures, and algorithms.",
    accentColor: "#4F46E5",
    badgeBg: "bg-indigo-50 dark:bg-indigo-950/60",
    badgeText: "text-indigo-700 dark:text-indigo-300",
    featured: true,
  },
  {
    id: "general-knowledge",
    name: "General Knowledge",
    category: "General",
    shortDescription:
      "Challenge your curiosity with science milestones, world landmarks, civics, and culture.",
    accentColor: "#D97706",
    badgeBg: "bg-amber-50 dark:bg-amber-950/60",
    badgeText: "text-amber-700 dark:text-amber-300",
    featured: false,
  },
  {
    id: "geography",
    name: "Geography",
    category: "Social Sciences",
    shortDescription:
      "Study continents, climate zones, plate tectonics, rivers, and global ecosystems.",
    accentColor: "#0D9488",
    badgeBg: "bg-teal-50 dark:bg-teal-950/60",
    badgeText: "text-teal-700 dark:text-teal-300",
    featured: false,
  },
  {
    id: "history",
    name: "History",
    category: "Languages & Humanities",
    shortDescription:
      "Connect major civilizations, inventions, constitutional milestones, and modern history.",
    accentColor: "#B45309",
    badgeBg: "bg-orange-50 dark:bg-orange-950/60",
    badgeText: "text-orange-700 dark:text-orange-300",
    featured: false,
  },
  {
    id: "economics",
    name: "Economics",
    category: "Social Sciences",
    shortDescription:
      "Grasp supply and demand, inflation, opportunity cost, fiscal policy, and market structures.",
    accentColor: "#BE185D",
    badgeBg: "bg-rose-50 dark:bg-rose-950/60",
    badgeText: "text-rose-700 dark:text-rose-300",
    featured: false,
  },
];

export const SUBJECT_NAMES = SUBJECT_CATALOG.map((s) => s.name);
