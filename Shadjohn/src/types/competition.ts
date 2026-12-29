import type { StudentGroup } from "./classrooms";

export interface CompetitionQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface CompetitionParticipant {
  studentId: string;
  name: string;
  email?: string;
  group: StudentGroup;
}

export interface CompetitionSubmission {
  participantId: string;
  studentName: string;
  studentEmail?: string;
  group: "A" | "B";
  answers: Record<number, number>;
  score: number;
  totalQuestions: number;
  percentage: number;
  submittedAt: string;
}

export interface GroupProgress {
  currentQuestionIndex: number;
  answers: Record<number, number>;
  completed: boolean;
  score: number;
  totalQuestions: number;
  percentage: number;
  answeredBy?: Record<number, string>;
  completedAt?: string;
}

export type CompetitionStatus =
  | "upcoming"
  | "countdown"
  | "active"
  | "completed";

export interface Competition {
  id: string;
  classroomId: string;
  title: string;
  subject: string;
  durationMinutes: number;
  questions: CompetitionQuestion[];
  participants: CompetitionParticipant[];
  createdAt: string;
  status: CompetitionStatus;
  countdownEndsAt?: string;
  startedAt?: string;
  endsAt?: string;
  completedAt?: string;
  submissions?: Record<string, CompetitionSubmission>;
  groupProgress?: {
    A: GroupProgress;
    B: GroupProgress;
  };
  declaredWinner?: "A" | "B" | "Tie" | null;
  declaredAt?: string;
}
