import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  CheckCircle,
  Clock,
  Copy,
  Check,
  Crown,
  LogOut,
  Play,
  RotateCcw,
  Timer,
  Users,
  GraduationCap,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import type { Classroom } from "../types/classrooms";
import type { Competition } from "../types/competition";
import {
  dismissClassroomSession,
  findStudentInClassroom,
  getClassrooms,
  reopenClassroomSession,
  subscribeToClassroomSync,
} from "../utils/classroomStorage";
import {
  activateCompetition,
  answerCompetitionQuestionForGroup,
  completeCompetition,
  declareCompetitionWinner,
  getCompetitions,
  getGroupCompetitionStats,
  startCompetitionCountdown,
  updateCompetition,
  updateCompetitionDuration,
} from "../utils/competitionStorage";

const formatDuration = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const ClassroomWall = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const [competitions, setCompetitions] =
    useState<Competition[]>(getCompetitions);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState(false);

  // When a user clicks "Exit Session", they stay inside the classroom lobby
  const [exitedSessionId, setExitedSessionId] = useState<string | null>(null);

  const [pendingSelection, setPendingSelection] = useState<{
    questionIndex: number;
    optionIndex: number;
  } | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const classroom = classrooms.find((item) => item.id === id) ?? null;
  const classCompetitions = competitions.filter(
    (comp) => comp.classroomId === id
  );

  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const requestedCompetitionId = searchParams.get("competition");
  const candidateCompetition =
    classCompetitions.find((c) => c.id === requestedCompetitionId) ??
    classCompetitions.find(
      (c) => c.status === "countdown" || c.status === "active"
    ) ??
    classCompetitions[classCompetitions.length - 1] ??
    null;

  // If a new session becomes countdown/active, bring everyone back out of lobby
  const isLobbyMode =
    exitedSessionId !== null &&
    candidateCompetition?.id === exitedSessionId &&
    candidateCompetition.status !== "countdown" &&
    candidateCompetition.status !== "active";

  const activeCompetition = isLobbyMode ? null : candidateCompetition;

  useEffect(() => {
    const refresh = () => {
      setClassrooms(getClassrooms());
      setCompetitions(getCompetitions());
    };

    const unsubscribe = subscribeToClassroomSync(refresh);
    const interval = window.setInterval(refresh, 600);

    return () => {
      unsubscribe();
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  // Automatically exit all students to homepage if the teacher closes/dismisses the class
  useEffect(() => {
    if (!isTeacher && classroom?.dismissedAt) {
      navigate("/?dismissed=1", { replace: true });
    }
  }, [isTeacher, classroom?.dismissedAt, navigate]);

  // Countdown tick (5s pre-start countdown) AND overall session timer tick (active)
  useEffect(() => {
    if (
      activeCompetition?.status !== "countdown" &&
      activeCompetition?.status !== "active"
    ) {
      return;
    }

    const tick = window.setInterval(() => {
      const currentTime = Date.now();
      setNowMs(currentTime);

      if (
        activeCompetition.status === "countdown" &&
        activeCompetition.countdownEndsAt
      ) {
        const remaining =
          new Date(activeCompetition.countdownEndsAt).getTime() - currentTime;
        if (remaining <= 0) {
          activateCompetition(activeCompetition.id);
          setCompetitions(getCompetitions());
        }
      }

      if (
        activeCompetition.status === "active" &&
        activeCompetition.endsAt
      ) {
        const remainingSession =
          new Date(activeCompetition.endsAt).getTime() - currentTime;
        if (remainingSession <= 0) {
          completeCompetition(activeCompetition.id);
          setCompetitions(getCompetitions());
        }
      }
    }, 250);

    return () => window.clearInterval(tick);
  }, [
    activeCompetition?.id,
    activeCompetition?.status,
    activeCompetition?.countdownEndsAt,
    activeCompetition?.endsAt,
  ]);

  if (!classroom) {
    return (
      <div className="page-container">
        <h2>Classroom not found.</h2>
        <button
          className="primary-btn"
          onClick={() =>
            navigate(isTeacher ? "/classroom" : "/join-classroom")
          }
        >
          Go Back
        </button>
      </div>
    );
  }

  const currentStudent = !isTeacher
    ? findStudentInClassroom(classroom, user?.email, user?.name)
    : undefined;

  const studentGroup: "A" | "B" | null =
    currentStudent?.group === "A" || currentStudent?.group === "B"
      ? currentStudent.group
      : null;

  const groupA = classroom.students.filter((s) => s.group === "A");
  const groupB = classroom.students.filter((s) => s.group === "B");

  const stats = activeCompetition
    ? getGroupCompetitionStats(activeCompetition)
    : null;

  const myGroupProgress =
    studentGroup && activeCompetition
      ? activeCompetition.groupProgress?.[studentGroup]
      : undefined;

  const myGroupStats =
    studentGroup && stats ? stats[studentGroup] : undefined;

  const countdownSecondsLeft =
    activeCompetition?.status === "countdown" &&
    activeCompetition.countdownEndsAt
      ? Math.max(
          1,
          Math.ceil(
            (new Date(activeCompetition.countdownEndsAt).getTime() - nowMs) /
              1000
          )
        )
      : 0;

  const sessionSecondsLeft =
    activeCompetition?.status === "active" && activeCompetition.endsAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(activeCompetition.endsAt).getTime() - nowMs) / 1000
          )
        )
      : (activeCompetition?.durationMinutes ?? 0) * 60;

  const inviteCode = classroom.inviteCode ?? classroom.id;
  const inviteLink = `${window.location.origin}/join-classroom?code=${encodeURIComponent(inviteCode)}`;

  const handleCopyInvite = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDurationChange = (minutes: number) => {
    if (!activeCompetition) return;
    updateCompetitionDuration(activeCompetition.id, minutes);
    setCompetitions(getCompetitions());
  };

  const handleStartQuiz = () => {
    if (!activeCompetition) return;
    setNowMs(Date.now());
    setExitedSessionId(null);
    setPendingSelection(null);
    startCompetitionCountdown(activeCompetition.id, 5);
    setClassrooms(getClassrooms());
    setCompetitions(getCompetitions());
  };

  const handleFinishQuiz = () => {
    if (!activeCompetition) return;
    completeCompetition(activeCompetition.id);
    setCompetitions(getCompetitions());
  };

  const handleDeclareWinner = (winner: "A" | "B" | "Tie") => {
    if (!activeCompetition) return;
    declareCompetitionWinner(activeCompetition.id, winner);
    setCompetitions(getCompetitions());
  };

  const handleResetCompetition = () => {
    if (!activeCompetition) return;
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    setPendingSelection(null);
    setExitedSessionId(null);
    updateCompetition({
      ...activeCompetition,
      status: "upcoming",
      countdownEndsAt: undefined,
      startedAt: undefined,
      endsAt: undefined,
      completedAt: undefined,
      submissions: {},
      groupProgress: undefined,
      declaredWinner: null,
      declaredAt: undefined,
    });
    setCompetitions(getCompetitions());
  };

  const handleExitSession = () => {
    if (!candidateCompetition) return;
    setExitedSessionId(candidateCompetition.id);
    setSearchParams({});
  };

  const handleReopenSessionView = (competitionId: string) => {
    setExitedSessionId(null);
    setSearchParams({ competition: competitionId });
  };

  const handleDismissClass = () => {
    dismissClassroomSession(classroom.id);
    navigate("/?dismissed=1");
  };

  const handleReopenClass = () => {
    reopenClassroomSession(classroom.id);
    setClassrooms(getClassrooms());
  };

  const handleChooseOptionForGroup = (
    questionIndex: number,
    optionIndex: number
  ) => {
    if (
      !activeCompetition ||
      !studentGroup ||
      !user ||
      pendingSelection !== null
    ) {
      return;
    }

    setPendingSelection({ questionIndex, optionIndex });

    advanceTimerRef.current = window.setTimeout(() => {
      answerCompetitionQuestionForGroup(
        activeCompetition.id,
        studentGroup,
        questionIndex,
        optionIndex,
        {
          participantId: currentStudent?.id ?? user.id,
          studentName: currentStudent?.name ?? user.name,
          studentEmail: currentStudent?.email ?? user.email,
        }
      );
      setPendingSelection(null);
      setCompetitions(getCompetitions());
    }, 220);
  };

  const suggestedWinner: "A" | "B" | "Tie" = stats
    ? stats.A.totalScore > stats.B.totalScore
      ? "A"
      : stats.B.totalScore > stats.A.totalScore
        ? "B"
        : "Tie"
    : "Tie";

  const renderGroupPanel = (
    groupLabel: "A" | "B",
    members: Classroom["students"],
    sideClass: string
  ) => {
    const groupStats = stats ? stats[groupLabel] : null;
    const isWinner = activeCompetition?.declaredWinner === groupLabel;
    const isCompleted = activeCompetition?.status === "completed";
    const showGroupScore = isTeacher || isCompleted;

    return (
      <aside className={`wall-group-panel ${sideClass}`}>
        <div className="wall-group-header">
          <div>
            <h2>
              Group {groupLabel} {isWinner && <Crown size={18} />}
            </h2>
            <span>{members.length} Members</span>
          </div>

          {groupStats && activeCompetition && (
            <div className="wall-group-score">
              {showGroupScore ? (
                <>
                  <strong>{groupStats.totalScore} pts</strong>
                  <span>{groupStats.avgPercentage}%</span>
                </>
              ) : (
                <>
                  <strong>
                    {groupStats.completed
                      ? "Completed"
                      : `Q${groupStats.currentQuestionIndex + 1}/${groupStats.totalQuestions}`}
                  </strong>
                  <span>
                    {groupStats.answeredCount}/{groupStats.totalQuestions}{" "}
                    answered
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="wall-member-list">
          {members.length === 0 ? (
            <p className="wall-empty-members">
              No members in Group {groupLabel} yet.
            </p>
          ) : (
            members.map((member) => {
              const isMe =
                !isTeacher &&
                (member.id === currentStudent?.id ||
                  member.email.toLowerCase() === user?.email.toLowerCase());

              return (
                <div
                  key={member.id}
                  className={`wall-member-item ${isMe ? "is-me" : ""}`}
                >
                  <div>
                    <strong>
                      {member.name} {isMe && "(You)"}
                    </strong>
                    <span>{member.studentId}</span>
                  </div>

                  {groupStats?.completed ? (
                    <span className="member-status submitted">
                      <CheckCircle size={14} /> Completed
                    </span>
                  ) : (
                    <span className="member-status waiting">
                      {activeCompetition?.status === "active"
                        ? `Q${(groupStats?.currentQuestionIndex ?? 0) + 1}`
                        : "Ready"}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
    );
  };

  return (
    <div className="classroom-wall-shell">
      {/* TOP HEADER: TEACHER, OVERALL TIMER & CLASS CONTROLS */}
      <header className="wall-teacher-header">
        <div className="wall-header-left">
          <button
            type="button"
            className="wall-back-btn"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={16} /> {isTeacher ? "Homepage" : "Exit Classroom"}
          </button>

          {isTeacher && (
            <button
              type="button"
              className="wall-back-btn"
              onClick={() => navigate(`/classroom/${classroom.id}`)}
            >
              Manage Classroom
            </button>
          )}

          <div className="wall-teacher-badge">
            <GraduationCap size={24} />
            <div>
              <span className="wall-teacher-label">CLASSROOM TEACHER</span>
              <strong>{classroom.teacherName || "Classroom Teacher"}</strong>
            </div>
          </div>

          <div className="wall-class-meta">
            <h1>{classroom.name}</h1>
            <p>
              {classroom.subject} • Invite Code: <strong>{inviteCode}</strong>
            </p>
          </div>
        </div>

        <div className="wall-header-actions">
          {activeCompetition?.status === "active" && (
            <div className="wall-session-timer-badge">
              <Timer size={16} />
              <span>Session Time: {formatDuration(sessionSecondsLeft)}</span>
            </div>
          )}

          {classCompetitions.length > 1 && (
            <select
              className="wall-comp-select"
              value={activeCompetition?.id ?? ""}
              onChange={(e) => {
                if (e.target.value) {
                  handleReopenSessionView(e.target.value);
                }
              }}
            >
              {!activeCompetition && (
                <option value="">Classroom Lobby</option>
              )}
              {classCompetitions.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.title} ({comp.status})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="copy-invite-btn"
            onClick={handleCopyInvite}
          >
            {copied ? (
              <>
                <Check size={14} /> Invite Copied
              </>
            ) : (
              <>
                <Copy size={14} /> Copy Invite Link
              </>
            )}
          </button>

          {isTeacher && activeCompetition?.status === "upcoming" && (
            <button
              type="button"
              className="primary-btn"
              onClick={handleStartQuiz}
            >
              <Play size={16} /> Start Quiz (5s)
            </button>
          )}

          {isTeacher && activeCompetition?.status === "active" && (
            <button
              type="button"
              className="primary-btn"
              onClick={handleFinishQuiz}
            >
              End Session Now
            </button>
          )}

          {isTeacher &&
            activeCompetition &&
            activeCompetition.status !== "upcoming" && (
              <button
                type="button"
                className="results-btn secondary"
                onClick={handleResetCompetition}
              >
                <RotateCcw size={15} /> Reset
              </button>
            )}

          {isTeacher &&
            (classroom.dismissedAt ? (
              <button
                type="button"
                className="primary-btn"
                onClick={handleReopenClass}
              >
                Re-open Classroom
              </button>
            ) : (
              <button
                type="button"
                className="remove-question-btn"
                onClick={handleDismissClass}
              >
                <LogOut size={15} /> Close Classroom
              </button>
            ))}
        </div>
      </header>

      {isTeacher && classroom.dismissedAt && (
        <div className="wall-dismissed-notice">
          <span>
            This classroom is currently dismissed for students. Click{" "}
            <strong>Re-open Classroom</strong> or start a competition to admit
            students again.
          </span>
        </div>
      )}

      {/* 3-COLUMN ARENA: GROUP A (LEFT) | CLASSROOM WALL (CENTER) | GROUP B (RIGHT) */}
      <div className="wall-arena-grid">
        {renderGroupPanel("A", groupA, "group-a")}

        <main className="wall-center-stage">
          {isLobbyMode ? (
            <div className="wall-card wall-center-message">
              <Users size={44} />
              <h2>Classroom Lobby — Waiting for Next Session</h2>
              <p>
                You exited that quiz session, and you remain inside{" "}
                <strong>{classroom.name}</strong>.{" "}
                {isTeacher
                  ? "Create a new quiz session whenever you're ready—everyone still in the classroom will see it automatically."
                  : "When the teacher creates a new quiz session, it will appear here automatically until the teacher closes the classroom."}
              </p>

              <div className="wall-declare-actions" style={{ justifyContent: "center" }}>
                {candidateCompetition && (
                  <button
                    type="button"
                    className="results-btn secondary"
                    onClick={() =>
                      handleReopenSessionView(candidateCompetition.id)
                    }
                  >
                    Return to {candidateCompetition.title}
                  </button>
                )}

                {isTeacher && (
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() =>
                      navigate(`/classroom/${classroom.id}/competition`)
                    }
                  >
                    Create Another Quiz Session
                  </button>
                )}

                {!isTeacher && (
                  <button
                    type="button"
                    className="secondary-action-btn"
                    onClick={() => navigate("/")}
                  >
                    <LogOut size={16} /> Exit Classroom
                  </button>
                )}
              </div>
            </div>
          ) : !activeCompetition ? (
            <div className="wall-card wall-center-message">
              <Users size={44} />
              <h2>No Competition Set Up Yet</h2>
              <p>
                {isTeacher
                  ? "Create a competition with questions, options, and explanations to start on the classroom wall."
                  : "Your teacher has not launched a competition for this classroom yet. Stay tuned!"}
              </p>
              {isTeacher && (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() =>
                    navigate(`/classroom/${classroom.id}/competition`)
                  }
                >
                  Create Competition
                </button>
              )}
            </div>
          ) : activeCompetition.status === "upcoming" ? (
            <div className="wall-card wall-center-message">
              <span className="wall-status-pill upcoming">
                Upcoming Competition
              </span>
              <h2>{activeCompetition.title}</h2>
              <p>
                Subject: <strong>{activeCompetition.subject}</strong> •{" "}
                {activeCompetition.questions.length} Questions •{" "}
                {activeCompetition.durationMinutes} mins session timer
              </p>

              {isTeacher && (
                <div className="wall-duration-control">
                  <label htmlFor="wall-duration-input">
                    Overall Session Timer (minutes):
                  </label>
                  <input
                    id="wall-duration-input"
                    type="number"
                    min={1}
                    max={180}
                    value={activeCompetition.durationMinutes}
                    onChange={(e) =>
                      handleDurationChange(Number(e.target.value))
                    }
                  />
                </div>
              )}

              {!isTeacher && currentStudent && (
                <div className="wall-student-group-banner">
                  You are assigned to{" "}
                  <strong>
                    {studentGroup
                      ? `Group ${studentGroup}`
                      : "Awaiting Group Assignment"}
                  </strong>
                </div>
              )}

              {isTeacher ? (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleStartQuiz}
                >
                  <Play size={18} /> Start Quiz (5s Countdown)
                </button>
              ) : (
                <div className="wall-waiting-box">
                  <Clock size={22} />
                  <span>
                    Waiting for the teacher to start the quiz. It will begin
                    with a 5-second countdown automatically.
                  </span>
                </div>
              )}
            </div>
          ) : activeCompetition.status === "countdown" ? (
            <div className="wall-card wall-countdown-stage">
              <span className="wall-status-pill countdown">Get Ready!</span>
              <h2>{activeCompetition.title}</h2>
              <div className="wall-countdown-circle">
                {countdownSecondsLeft}
              </div>
              <p className="wall-countdown-text">
                Quiz starts in {countdownSecondsLeft} second
                {countdownSecondsLeft === 1 ? "" : "s"}...
              </p>
            </div>
          ) : activeCompetition.status === "active" ? (
            isTeacher ? (
              <div className="wall-card">
                <div className="wall-live-banner">
                  <span className="wall-status-pill live">
                    LIVE QUIZ • {formatDuration(sessionSecondsLeft)} LEFT
                  </span>
                  <strong>{activeCompetition.title}</strong>
                </div>

                {(stats?.A.completed || stats?.B.completed) && (
                  <div className="wall-group-finished-alert">
                    <CheckCircle size={18} />
                    <span>
                      {stats?.A.completed && stats?.B.completed
                        ? "Both Group A and Group B have completed all questions!"
                        : stats?.A.completed
                          ? "Group A has completed all questions! Group B is still answering."
                          : "Group B has completed all questions! Group A is still answering."}
                    </span>
                  </div>
                )}

                <div className="wall-scoreboard-row">
                  <div className="wall-score-box group-a">
                    <span>Group A</span>
                    <h3>{stats?.A.totalScore ?? 0} pts</h3>
                    <p>
                      {stats?.A.completed
                        ? "Completed all questions"
                        : `On Question ${(stats?.A.currentQuestionIndex ?? 0) + 1} of ${activeCompetition.questions.length}`}
                    </p>
                  </div>
                  <div className="wall-score-box group-b">
                    <span>Group B</span>
                    <h3>{stats?.B.totalScore ?? 0} pts</h3>
                    <p>
                      {stats?.B.completed
                        ? "Completed all questions"
                        : `On Question ${(stats?.B.currentQuestionIndex ?? 0) + 1} of ${activeCompetition.questions.length}`}
                    </p>
                  </div>
                </div>

                <div className="wall-teacher-preview">
                  <h3>
                    Competition Questions & Answer Key (Teacher Only —{" "}
                    {activeCompetition.questions.length})
                  </h3>
                  {activeCompetition.questions.map((q, idx) => (
                    <div className="wall-preview-item" key={q.id}>
                      <strong>
                        Q{idx + 1}. {q.question}
                      </strong>
                      <span>
                        Correct Answer: Option{" "}
                        {String.fromCharCode(65 + q.correctAnswer)} (
                        {q.options[q.correctAnswer]})
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="primary-btn"
                  style={{ width: "100%", marginTop: "16px" }}
                  onClick={handleFinishQuiz}
                >
                  End Session & Review Results
                </button>
              </div>
            ) : !studentGroup ? (
              <div className="wall-card wall-center-message">
                <Users size={42} />
                <h2>Group Assignment Required</h2>
                <p>
                  Ask your teacher to assign you to Group A or Group B before
                  participating on the classroom wall.
                </p>
              </div>
            ) : myGroupProgress?.completed || myGroupStats?.completed ? (
              <div className="wall-card wall-center-message">
                <CheckCircle size={44} />
                <h2>Group {studentGroup} Completed All Questions!</h2>
                <p>
                  Group {studentGroup} has completed all{" "}
                  {activeCompetition.questions.length} questions. Waiting for
                  the other group or the session timer (
                  {formatDuration(sessionSecondsLeft)}) so the teacher can
                  review the session and declare the winner.
                </p>
              </div>
            ) : (
              <div className="wall-card">
                {(() => {
                  const otherGroup = studentGroup === "A" ? "B" : "A";
                  const otherGroupCompleted =
                    stats?.[otherGroup]?.completed ?? false;
                  const groupQIndex =
                    myGroupProgress?.currentQuestionIndex ?? 0;
                  const question = activeCompetition.questions[groupQIndex];
                  const totalQuestions = activeCompetition.questions.length;
                  const isCurrentlySelected =
                    pendingSelection?.questionIndex === groupQIndex
                      ? pendingSelection.optionIndex
                      : undefined;

                  return (
                    <>
                      <div className="wall-live-banner">
                        <span className="wall-status-pill live">
                          Group {studentGroup} • Question {groupQIndex + 1} of{" "}
                          {totalQuestions}
                        </span>
                        <strong>
                          Time Left: {formatDuration(sessionSecondsLeft)}
                        </strong>
                      </div>

                      {otherGroupCompleted && (
                        <div className="wall-group-finished-alert">
                          <CheckCircle size={17} />
                          <span>
                            Group {otherGroup} has completed all questions!
                          </span>
                        </div>
                      )}

                      <div
                        className="quiz-progress"
                        style={{ marginBottom: "20px" }}
                      >
                        <div
                          className="quiz-progress-fill"
                          style={{
                            width: `${
                              ((groupQIndex + 1) / totalQuestions) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <h2 className="wall-question-title">
                        {question.question}
                      </h2>

                      <div className="answer-options">
                        {question.options.map((option, optIdx) => (
                          <button
                            type="button"
                            key={`${question.id}-${optIdx}`}
                            disabled={pendingSelection !== null}
                            className={`answer-option ${
                              isCurrentlySelected === optIdx ? "selected" : ""
                            }`}
                            onClick={() =>
                              handleChooseOptionForGroup(groupQIndex, optIdx)
                            }
                          >
                            <span className="option-letter">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            {option}
                          </button>
                        ))}
                      </div>

                      <p
                        style={{
                          marginTop: "16px",
                          color: "#64748b",
                          fontSize: "0.9rem",
                          textAlign: "center",
                        }}
                      >
                        Choose an option — Group {studentGroup} advances
                        automatically to the next question.
                      </p>
                    </>
                  );
                })()}
              </div>
            )
          ) : (
            /* COMPLETED SESSION REVIEW & WINNER DECLARATION */
            <div className="wall-card">
              <div className="wall-live-banner">
                <span className="wall-status-pill completed">
                  Session Completed
                </span>
                <strong>{activeCompetition.title}</strong>
              </div>

              {(stats?.A.completed || stats?.B.completed) && (
                <div className="wall-group-finished-alert">
                  <CheckCircle size={18} />
                  <span>
                    {stats?.A.completed && stats?.B.completed
                      ? "Group A and Group B completed all questions — Session Completed."
                      : stats?.A.completed
                        ? "Group A completed all questions — Session Completed."
                        : stats?.B.completed
                          ? "Group B completed all questions — Session Completed."
                          : "Session Completed."}
                  </span>
                </div>
              )}

              {activeCompetition.declaredWinner ? (
                <div className="wall-winner-banner">
                  <Crown size={36} />
                  <div>
                    <span>
                      SESSION COMPLETED • OFFICIAL WINNER DECLARED BY TEACHER
                    </span>
                    <h2>
                      {activeCompetition.declaredWinner === "Tie"
                        ? "It's a Draw! Both Groups Tied!"
                        : `Congratulations Group ${activeCompetition.declaredWinner}!`}
                    </h2>
                  </div>
                </div>
              ) : (
                <div
                  className="wall-waiting-box"
                  style={{ marginBottom: "20px" }}
                >
                  <Award size={22} />
                  <span>
                    {isTeacher
                      ? `Session completed! Review the group scores and questions below, then declare the winner (Suggested: ${
                          suggestedWinner === "Tie"
                            ? "Tie"
                            : `Group ${suggestedWinner}`
                        }).`
                      : "Session completed! Only the teacher reviews the session and declares the official winner."}
                  </span>
                </div>
              )}

              <div className="wall-scoreboard-row">
                <div
                  className={`wall-score-box group-a ${
                    activeCompetition.declaredWinner === "A" ? "winner" : ""
                  }`}
                >
                  <span>Group A Performance</span>
                  <h3>{stats?.A.totalScore ?? 0} pts</h3>
                  <p>
                    Score: {stats?.A.avgPercentage ?? 0}% (
                    {stats?.A.totalScore ?? 0}/
                    {stats?.A.totalQuestions ??
                      activeCompetition.questions.length}
                    )
                  </p>
                </div>

                <div
                  className={`wall-score-box group-b ${
                    activeCompetition.declaredWinner === "B" ? "winner" : ""
                  }`}
                >
                  <span>Group B Performance</span>
                  <h3>{stats?.B.totalScore ?? 0} pts</h3>
                  <p>
                    Score: {stats?.B.avgPercentage ?? 0}% (
                    {stats?.B.totalScore ?? 0}/
                    {stats?.B.totalQuestions ??
                      activeCompetition.questions.length}
                    )
                  </p>
                </div>
              </div>

              <div className="wall-declare-actions">
                {isTeacher && (
                  <>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => handleDeclareWinner("A")}
                    >
                      <Crown size={16} /> Declare Group A Winner
                    </button>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => handleDeclareWinner("B")}
                    >
                      <Crown size={16} /> Declare Group B Winner
                    </button>
                    <button
                      type="button"
                      className="results-btn secondary"
                      onClick={() => handleDeclareWinner("Tie")}
                    >
                      Declare Tie
                    </button>
                  </>
                )}

                <button
                  type="button"
                  className="secondary-action-btn"
                  onClick={handleExitSession}
                >
                  <LogOut size={16} /> Exit Session (Stay in Classroom)
                </button>
              </div>

              {isTeacher && (
                <div className="wall-explanations-list">
                  <h3>Teacher Session Review — Questions & Answers</h3>
                  {activeCompetition.questions.map((q, index) => (
                    <div className="wall-preview-item" key={q.id}>
                      <strong>
                        Q{index + 1}. {q.question}
                      </strong>
                      <p>
                        Group A chose:{" "}
                        <strong>
                          {activeCompetition.groupProgress?.A.answers[index] !==
                          undefined
                            ? q.options[
                                activeCompetition.groupProgress.A.answers[index]
                              ]
                            : "Not answered"}
                        </strong>{" "}
                        • Group B chose:{" "}
                        <strong>
                          {activeCompetition.groupProgress?.B.answers[index] !==
                          undefined
                            ? q.options[
                                activeCompetition.groupProgress.B.answers[index]
                              ]
                            : "Not answered"}
                        </strong>
                      </p>
                      <p>
                        Correct Answer:{" "}
                        <strong className="correct-answer">
                          Option {String.fromCharCode(65 + q.correctAnswer)} —{" "}
                          {q.options[q.correctAnswer]}
                        </strong>
                      </p>
                      <p className="wall-explanation-text">
                        Explanation: {q.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {renderGroupPanel("B", groupB, "group-b")}
      </div>
    </div>
  );
};

export default ClassroomWall;
