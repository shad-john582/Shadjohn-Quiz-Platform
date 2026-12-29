import type {
  Competition,
  CompetitionSubmission,
  GroupProgress,
} from "../types/competition";
import {
  broadcastClassroomSync,
  reopenClassroomSession,
} from "./classroomStorage";

const STORAGE_KEY = "quizplatform_competitions";

export const createInitialGroupProgress = (
  totalQuestions: number
): GroupProgress => ({
  currentQuestionIndex: 0,
  answers: {},
  completed: false,
  score: 0,
  totalQuestions,
  percentage: 0,
  answeredBy: {},
});

export const getCompetitions = (): Competition[] => {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved) as Competition[];
  } catch {
    return [];
  }
};

export const saveCompetitions = (competitions: Competition[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(competitions));
  broadcastClassroomSync({ type: "competitions_updated" });
};

export const addCompetition = (competition: Competition): void => {
  const competitions = getCompetitions();
  competitions.push(competition);
  saveCompetitions(competitions);
};

export const updateCompetition = (updated: Competition): void => {
  const competitions = getCompetitions();
  const next = competitions.map((item) =>
    item.id === updated.id ? updated : item
  );
  saveCompetitions(next);
};

export const updateCompetitionDuration = (
  competitionId: string,
  durationMinutes: number
): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  const safeMinutes = Math.max(1, Math.round(durationMinutes));
  const updated: Competition = {
    ...target,
    durationMinutes: safeMinutes,
  };
  updateCompetition(updated);
  return updated;
};

export const startCompetitionCountdown = (
  competitionId: string,
  countdownSeconds = 5
): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  reopenClassroomSession(target.classroomId);

  const total = target.questions.length;
  const updated: Competition = {
    ...target,
    status: "countdown",
    countdownEndsAt: new Date(Date.now() + countdownSeconds * 1000).toISOString(),
    endsAt: undefined,
    declaredWinner: null,
    declaredAt: undefined,
    submissions: {},
    groupProgress: {
      A: createInitialGroupProgress(total),
      B: createInitialGroupProgress(total),
    },
  };

  updateCompetition(updated);
  return updated;
};

export const activateCompetition = (competitionId: string): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  if (target.status === "active" || target.status === "completed") {
    return target;
  }

  const total = target.questions.length;
  const startedAtMs = Date.now();
  const updated: Competition = {
    ...target,
    status: "active",
    startedAt: target.startedAt ?? new Date(startedAtMs).toISOString(),
    endsAt:
      target.endsAt ??
      new Date(startedAtMs + target.durationMinutes * 60 * 1000).toISOString(),
    groupProgress: target.groupProgress ?? {
      A: createInitialGroupProgress(total),
      B: createInitialGroupProgress(total),
    },
  };

  updateCompetition(updated);
  return updated;
};

export const answerCompetitionQuestionForGroup = (
  competitionId: string,
  group: "A" | "B",
  questionIndex: number,
  optionIndex: number,
  student: {
    participantId: string;
    studentName: string;
    studentEmail?: string;
  }
): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target || target.status !== "active") return null;

  const total = target.questions.length;
  const currentGroupProgress = target.groupProgress ?? {
    A: createInitialGroupProgress(total),
    B: createInitialGroupProgress(total),
  };

  const groupState = currentGroupProgress[group];
  if (groupState.completed || groupState.currentQuestionIndex !== questionIndex) {
    return target;
  }

  const nextAnswers: Record<number, number> = {
    ...groupState.answers,
    [questionIndex]: optionIndex,
  };
  const nextAnsweredBy: Record<number, string> = {
    ...(groupState.answeredBy ?? {}),
    [questionIndex]: student.studentName,
  };

  const isLast = questionIndex >= total - 1;
  const score = target.questions.filter(
    (q, idx) => nextAnswers[idx] === q.correctAnswer
  ).length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const nextGroupState: GroupProgress = {
    currentQuestionIndex: isLast ? questionIndex : questionIndex + 1,
    answers: nextAnswers,
    completed: isLast,
    score,
    totalQuestions: total,
    percentage,
    answeredBy: nextAnsweredBy,
    completedAt: isLast ? new Date().toISOString() : undefined,
  };

  const nextGroupProgress = {
    ...currentGroupProgress,
    [group]: nextGroupState,
  };

  const nextSubmissions = { ...(target.submissions ?? {}) };
  if (isLast) {
    nextSubmissions[student.participantId] = {
      participantId: student.participantId,
      studentName: student.studentName,
      studentEmail: student.studentEmail,
      group,
      answers: nextAnswers,
      score,
      totalQuestions: total,
      percentage,
      submittedAt: new Date().toISOString(),
    };
  }

  const bothFinished = nextGroupProgress.A.completed && nextGroupProgress.B.completed;

  const updated: Competition = {
    ...target,
    groupProgress: nextGroupProgress,
    submissions: nextSubmissions,
    status: bothFinished ? "completed" : target.status,
    completedAt: bothFinished ? new Date().toISOString() : target.completedAt,
  };

  updateCompetition(updated);
  return updated;
};

export const submitCompetitionAnswers = (
  competitionId: string,
  submission: CompetitionSubmission
): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  const updated: Competition = {
    ...target,
    submissions: {
      ...(target.submissions ?? {}),
      [submission.participantId]: submission,
    },
  };

  updateCompetition(updated);
  return updated;
};

export const completeCompetition = (competitionId: string): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  const updated: Competition = {
    ...target,
    status: "completed",
    completedAt: new Date().toISOString(),
  };

  updateCompetition(updated);
  return updated;
};

export const declareCompetitionWinner = (
  competitionId: string,
  winner: "A" | "B" | "Tie"
): Competition | null => {
  const competitions = getCompetitions();
  const target = competitions.find((item) => item.id === competitionId);
  if (!target) return null;

  const updated: Competition = {
    ...target,
    status: "completed",
    completedAt: target.completedAt ?? new Date().toISOString(),
    declaredWinner: winner,
    declaredAt: new Date().toISOString(),
  };

  updateCompetition(updated);
  return updated;
};

export const getGroupCompetitionStats = (competition: Competition) => {
  const submissions = Object.values(competition.submissions ?? {});
  const groupASubs = submissions.filter((s) => s.group === "A");
  const groupBSubs = submissions.filter((s) => s.group === "B");

  const calc = (group: "A" | "B", list: CompetitionSubmission[]) => {
    const progress = competition.groupProgress?.[group];
    if (progress) {
      const answeredCount = Object.keys(progress.answers).length;
      const totalQuestions = progress.totalQuestions || competition.questions.length;
      const score = progress.score;
      const percentage =
        totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

      return {
        submissions: list,
        submittedCount: progress.completed ? 1 : 0,
        answeredCount,
        totalQuestions,
        currentQuestionIndex: progress.currentQuestionIndex,
        completed: progress.completed,
        totalScore: score,
        totalPossible: totalQuestions,
        avgPercentage: percentage,
      };
    }

    const totalScore = list.reduce((sum, s) => sum + s.score, 0);
    const totalPossible = list.reduce((sum, s) => sum + s.totalQuestions, 0);
    const avgPercentage =
      list.length > 0
        ? Math.round(
            list.reduce((sum, s) => sum + s.percentage, 0) / list.length
          )
        : 0;
    return {
      submissions: list,
      submittedCount: list.length,
      answeredCount: totalPossible,
      totalQuestions: competition.questions.length,
      currentQuestionIndex: 0,
      completed: list.length > 0,
      totalScore,
      totalPossible,
      avgPercentage,
    };
  };

  return {
    A: calc("A", groupASubs),
    B: calc("B", groupBSubs),
  };
};
