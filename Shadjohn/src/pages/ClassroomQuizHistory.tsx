import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Crown,
  Eye,
  EyeOff,
  Radio,
  Sparkles,
  Trophy,
  Users,
  BookOpen,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import {
  findStudentInClassroom,
  getClassrooms,
} from "../utils/classroomStorage";
import {
  getCompetitions,
  getGroupCompetitionStats,
} from "../utils/competitionStorage";

const ClassroomQuizHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [expandedCompId, setExpandedCompId] = useState<string | null>(null);
  const [showAllMap, setShowAllMap] = useState<Record<string, boolean>>({});

  const classrooms = getClassrooms();
  const competitions = getCompetitions();

  // Match all competitions where this student participated or belongs to the classroom
  const studentEntries = competitions
    .map((competition) => {
      const classroom = classrooms.find(
        (cls) => cls.id === competition.classroomId
      );
      if (!classroom) return null;

      const member = findStudentInClassroom(
        classroom,
        user?.email,
        user?.name
      );

      const submissions = Object.values(competition.submissions ?? {});
      const matchedSubmission =
        (member && competition.submissions?.[member.id]) ||
        (user?.id && competition.submissions?.[user.id]) ||
        submissions.find(
          (sub) =>
            (user?.email &&
              sub.studentEmail?.toLowerCase() === user.email.toLowerCase()) ||
            (user?.name &&
              sub.studentName.toLowerCase() === user.name.toLowerCase())
        );

      const memberGroup =
        member?.group === "A" || member?.group === "B" ? member.group : null;
      const groupProg = memberGroup
        ? competition.groupProgress?.[memberGroup]
        : undefined;

      const mySubmission =
        matchedSubmission ??
        (memberGroup && groupProg && (groupProg.completed || competition.status === "completed")
          ? {
              participantId: member?.id ?? user?.id ?? "",
              studentName: member?.name ?? user?.name ?? "",
              studentEmail: member?.email ?? user?.email,
              group: memberGroup,
              answers: groupProg.answers,
              score: groupProg.score,
              totalQuestions:
                groupProg.totalQuestions || competition.questions.length,
              percentage: groupProg.percentage,
              submittedAt:
                groupProg.completedAt ??
                competition.completedAt ??
                competition.createdAt,
            }
          : undefined);

      if (!mySubmission) return null;

      const groupStats = getGroupCompetitionStats(competition);

      return {
        competition,
        classroom,
        mySubmission,
        groupStats,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort(
      (a, b) =>
        new Date(b.mySubmission.submittedAt).getTime() -
        new Date(a.mySubmission.submittedAt).getTime()
    );

  const totalParticipated = studentEntries.length;
  const totalWins = studentEntries.filter(
    (entry) =>
      entry.competition.declaredWinner === entry.mySubmission.group
  ).length;
  const averageScore =
    totalParticipated > 0
      ? Math.round(
          studentEntries.reduce(
            (sum, entry) => sum + entry.mySubmission.percentage,
            0
          ) / totalParticipated
        )
      : 0;
  const bestScore =
    totalParticipated > 0
      ? Math.max(...studentEntries.map((e) => e.mySubmission.percentage))
      : 0;

  return (
    <DashboardLayout title="Classroom Quiz History" role="student">
      <div className="dashboard-welcome">
        <div>
          <h2>Classroom Competition History</h2>
          <p>
            Separate record of your live classroom group competitions, team
            results, and answer reviews.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate("/join-classroom")}
        >
          <Radio size={17} /> Enter Classroom Wall
        </button>
      </div>

      <div className="history-stats">
        <div className="history-stat-card">
          <Users />
          <h2>{totalParticipated}</h2>
          <p>Classroom Quizzes</p>
        </div>

        <div className="history-stat-card">
          <Crown />
          <h2>{totalWins}</h2>
          <p>Team Wins</p>
        </div>

        <div className="history-stat-card">
          <Trophy />
          <h2>{averageScore}%</h2>
          <p>Average Score</p>
        </div>

        <div className="history-stat-card">
          <h2>{bestScore}%</h2>
          <p>Best Competition Score</p>
        </div>
      </div>

      {studentEntries.length === 0 ? (
        <div className="empty-history">
          <BookOpen size={45} />
          <h3>No Classroom Quiz History Yet</h3>
          <p>
            Join a teacher&apos;s classroom and participate in a Group A vs
            Group B competition to see your classroom quiz history here.
          </p>
          <button onClick={() => navigate("/join-classroom")}>
            Go to Classroom Wall
          </button>
        </div>
      ) : (
        <div className="history-list">
          <h2>Completed Classroom Competitions</h2>

          {studentEntries.map(
            ({ competition, classroom, mySubmission, groupStats }) => {
              const isExpanded = expandedCompId === competition.id;
              const isCompleted = competition.status === "completed";

              const questionRows = competition.questions.map((q, idx) => ({
                question: q,
                index: idx,
                selectedAnswer: mySubmission.answers[idx],
                isCorrect: mySubmission.answers[idx] === q.correctAnswer,
              }));

              const failedRows = questionRows.filter((row) => !row.isCorrect);
              const showAll =
                Boolean(showAllMap[competition.id]) || failedRows.length === 0;
              const visibleRows = showAll ? questionRows : failedRows;

              const winnerLabel = competition.declaredWinner
                ? competition.declaredWinner === "Tie"
                  ? "Tie"
                  : `Group ${competition.declaredWinner} Won`
                : isCompleted
                  ? "Pending Winner Declaration"
                  : "In Progress";

              return (
                <div className="history-attempt-block" key={competition.id}>
                  <div className="history-card">
                    <div className="history-card-info">
                      <h3>
                        {competition.title} — {classroom.name}
                      </h3>
                      <p>
                        Subject: {competition.subject} • Your Team:{" "}
                        <strong>Group {mySubmission.group}</strong>
                      </p>
                      <p>
                        Team Totals — Group A: {groupStats.A.totalScore} pts •
                        Group B: {groupStats.B.totalScore} pts
                      </p>
                      <p>
                        Submitted:{" "}
                        {new Date(mySubmission.submittedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="history-card-score">
                      <h3>{mySubmission.percentage}%</h3>
                      <p>
                        {mySubmission.score}/{mySubmission.totalQuestions} correct
                      </p>
                    </div>

                    <div
                      className={`history-status ${
                        competition.declaredWinner === mySubmission.group
                          ? "passed"
                          : competition.declaredWinner
                            ? "failed"
                            : ""
                      }`}
                    >
                      {winnerLabel}
                    </div>

                    <div className="saved-competition-actions">
                      <button
                        type="button"
                        className="secondary-action-btn"
                        onClick={() =>
                          navigate(
                            `/classroom-wall/${classroom.id}?competition=${competition.id}`
                          )
                        }
                      >
                        <Radio size={15} /> Wall
                      </button>

                      {isCompleted && (
                        <button
                          type="button"
                          className="review-history-btn"
                          onClick={() =>
                            setExpandedCompId((prev) =>
                              prev === competition.id ? null : competition.id
                            )
                          }
                        >
                          {isExpanded ? (
                            <>
                              <EyeOff size={16} /> Hide Answers
                            </>
                          ) : (
                            <>
                              <Eye size={16} /> Reveal Answers
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && isCompleted && (
                    <div className="history-reveal-panel">
                      <div className="history-reveal-toolbar">
                        <strong>
                          {failedRows.length > 0 && !showAll
                            ? `Questions You Missed (${failedRows.length})`
                            : `All Competition Questions (${questionRows.length})`}
                        </strong>

                        {failedRows.length > 0 && (
                          <button
                            type="button"
                            className="secondary-action-btn"
                            onClick={() =>
                              setShowAllMap((prev) => ({
                                ...prev,
                                [competition.id]: !prev[competition.id],
                              }))
                            }
                          >
                            {showAll
                              ? `Show Only Missed (${failedRows.length})`
                              : `Show All (${questionRows.length})`}
                          </button>
                        )}
                      </div>

                      {visibleRows.map((row) => (
                        <div className="review-card" key={row.index}>
                          <div className="quiz-card-top">
                            <h3>
                              Question {row.index + 1}: {row.question.question}
                            </h3>
                            <span
                              className={
                                row.isCorrect
                                  ? "correct-label"
                                  : "incorrect-label"
                              }
                              style={{ marginTop: 0 }}
                            >
                              {row.isCorrect ? "Correct" : "Failed"}
                            </span>
                          </div>

                          <p>
                            Your answer:{" "}
                            <strong>
                              {row.selectedAnswer !== undefined
                                ? row.question.options[row.selectedAnswer]
                                : "Not answered"}
                            </strong>
                          </p>

                          <p>
                            Revealed Correct Answer:{" "}
                            <strong className="correct-answer">
                              Option{" "}
                              {String.fromCharCode(
                                65 + row.question.correctAnswer
                              )}{" "}
                              — {row.question.options[row.question.correctAnswer]}
                            </strong>
                          </p>

                          <div className="explanation">
                            <strong>Explanation:</strong>
                            <p>{row.question.explanation}</p>
                          </div>

                          <div style={{ marginTop: "14px" }}>
                            <button
                              type="button"
                              className="secondary-action-btn"
                              onClick={() =>
                                navigate(
                                  `/learn-more-topic?subject=${encodeURIComponent(competition.subject)}&question=${encodeURIComponent(row.question.question)}`
                                )
                              }
                            >
                              <Sparkles size={15} /> Learn More
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default ClassroomQuizHistory;
