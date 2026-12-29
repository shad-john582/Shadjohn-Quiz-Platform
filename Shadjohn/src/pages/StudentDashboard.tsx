import {
  BookOpen,
  Trophy,
  Target,
  Clock,
  ArrowRight,
  Radio,
  Compass,
  ClipboardList,
} from "lucide-react";

import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { getQuizHistory } from "../utils/quizHistory";
import {
  findStudentInClassroom,
  getClassrooms,
} from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";
import {
  getAssignments,
  getCompletedMaterialIds,
  getLearningMaterials,
} from "../utils/platformData";

const StudentDashboard = () => {
  const { user } = useAuth();
  const history = getQuizHistory();
  const totalQuizzes = history.length;
  const passedQuizzes = history.filter((attempt) => attempt.passed).length;
  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          history.reduce((sum, attempt) => sum + attempt.percentage, 0) /
            totalQuizzes
        )
      : 0;

  const classrooms = getClassrooms();
  const enrolledClassrooms = classrooms.filter((classroom) =>
    Boolean(findStudentInClassroom(classroom, user?.email, user?.name))
  );
  const competitions = getCompetitions();
  const liveCompetitionsCount = competitions.filter(
    (c) =>
      (c.status === "countdown" || c.status === "active") &&
      enrolledClassrooms.some((cls) => cls.id === c.classroomId)
  ).length;

  const assignments = getAssignments();
  const materials = getLearningMaterials();
  const completedMaterials = getCompletedMaterialIds();

  // Compute learning recommendation
  const lowestAttempt = [...history].sort((a, b) => a.percentage - b.percentage)[0];
  const recommendationText = lowestAttempt
    ? lowestAttempt.percentage < 70
      ? `Review ${lowestAttempt.subject} (${lowestAttempt.level}) study notes and retake a practice quiz to raise your ${lowestAttempt.percentage}% score.`
      : `You're averaging ${averageScore}%! Challenge yourself with an Advanced quiz in ${lowestAttempt.subject}.`
    : "Start with a Beginner quiz in Mathematics or Physics, or explore Study Materials to build momentum.";

  const statistics = [
    {
      title: "Quizzes Attempted",
      value: String(totalQuizzes),
      icon: <BookOpen size={24} />,
      color: "blue",
    },
    {
      title: "Average Score",
      value: `${averageScore}%`,
      icon: <Target size={24} />,
      color: "purple",
    },
    {
      title: "Quizzes Passed",
      value: String(passedQuizzes),
      icon: <Trophy size={24} />,
      color: "green",
    },
    {
      title: "Materials Completed",
      value: `${completedMaterials.length}/${materials.length}`,
      icon: <Clock size={24} />,
      color: "orange",
    },
  ];

  return (
    <DashboardLayout title="Student Dashboard" role="student">

      <div className="dashboard-welcome">
        <div>
          <h2>Are You Ready to Learn Something New?</h2>
          <p>
            Start a quiz in 3 quick clicks (Start Quiz → Subject & Level → Commence)
            or enter your teacher's live Classroom Wall.
          </p>
        </div>

        <div className="dashboard-welcome-actions">
          <Link to="/quiz-selection" className="primary-btn">
            Start a Quiz <ArrowRight size={18} />
          </Link>

          <Link to="/join-classroom" className="secondary-action-btn">
            <Radio size={18} />
            Classroom Wall
            {liveCompetitionsCount > 0 && ` (${liveCompetitionsCount} Live)`}
          </Link>
        </div>
      </div>

      <div className="statistics-grid">
        {statistics.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <p>{stat.title}</p>
            <h2>{stat.value}</h2>
          </div>
        ))}
      </div>

      {/* COMPLETED QUIZZES PERFORMANCE SECTION */}
      <div className="dashboard-section-heading">
        <h2>My Completed Quizzes Performance</h2>
        <Link to="/quiz-history">
          View All & Reveal Answers <ArrowRight size={16} />
        </Link>
      </div>

      <div className="content-card" style={{ marginBottom: "28px" }}>
        {history.length === 0 ? (
          <div className="classroom-access-row">
            <div>
              <h3>No Completed Quizzes Yet</h3>
              <p className="page-description">
                Complete a quiz to track your scores, pass rate, and subject
                progress right here on your dashboard.
              </p>
            </div>
            <Link to="/quiz-selection" className="primary-btn">
              Take Your First Quiz <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="dashboard-performance-list">
            {history.slice(0, 5).map((attempt) => (
              <div className="dashboard-perf-row" key={attempt.id}>
                <div className="dashboard-perf-info">
                  <strong>{attempt.subject}</strong>
                  <span>
                    {attempt.level} level •{" "}
                    {new Date(attempt.date).toLocaleDateString()}
                  </span>
                </div>

                <div className="dashboard-perf-bar-wrap">
                  <div className="quiz-progress" style={{ marginBottom: 0 }}>
                    <div
                      className="quiz-progress-fill"
                      style={{
                        width: `${attempt.percentage}%`,
                        background: attempt.passed ? "#16a34a" : "#dc2626",
                      }}
                    />
                  </div>
                </div>

                <div className="dashboard-perf-score">
                  <strong>
                    {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                  </strong>
                  <span
                    className={`history-status ${
                      attempt.passed ? "passed" : "failed"
                    }`}
                  >
                    {attempt.passed ? "Passed" : "Failed"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="recommendation-banner">
        <Compass size={22} />
        <div>
          <strong>Personalized Learning Recommendation</strong>
          <p>{recommendationText}</p>
        </div>
        <Link
          to={
            lowestAttempt
              ? `/quiz-selection?subject=${encodeURIComponent(lowestAttempt.subject)}`
              : "/quiz-selection"
          }
          className="primary-btn"
        >
          Practice Now
        </Link>
      </div>

      <div className="dashboard-section-heading">
        <h2>Classroom & Group Wall</h2>
        <Link to="/join-classroom">
          Open Invite Room <ArrowRight size={16} />
        </Link>
      </div>

      <div className="content-card" style={{ marginBottom: "28px" }}>
        <div className="classroom-access-row">
          <div>
            <h3>
              {enrolledClassrooms.length > 0
                ? `You are enrolled in ${enrolledClassrooms.length} classroom${enrolledClassrooms.length > 1 ? "s" : ""}`
                : "Join a Teacher's Classroom"}
            </h3>
            <p className="page-description">
              {enrolledClassrooms.length > 0
                ? "Enter your classroom wall to see Group A & Group B members and join live competitions."
                : "Have an invite link or code from your teacher? Click below to enter your classroom group."}
            </p>
          </div>
          <div className="dashboard-welcome-actions">
            <Link to="/classroom-history" className="secondary-action-btn">
              Classroom Quiz History
            </Link>
            <Link to="/join-classroom" className="primary-btn">
              <Radio size={17} /> Enter Classroom Room
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-section-heading">
        <h2>Continue Learning</h2>
        <Link to="/quiz-selection">Explore Subjects <ArrowRight size={16} /></Link>
      </div>

      <div className="learning-grid">
        <div className="learning-card">
          <span className="course-category">SCIENCE</span>
          <h3>Physics</h3>
          <p>Test your understanding of motion, energy and forces.</p>
          <Link to="/quiz-selection?subject=Physics">
            Start Learning <ArrowRight size={16} />
          </Link>
        </div>

        <div className="learning-card">
          <span className="course-category">MATHEMATICS</span>
          <h3>Mathematics</h3>
          <p>Practice algebra, geometry and mathematical reasoning.</p>
          <Link to="/quiz-selection?subject=Mathematics">
            Start Learning <ArrowRight size={16} />
          </Link>
        </div>

        <div className="learning-card">
          <span className="course-category">SCIENCE</span>
          <h3>Chemistry</h3>
          <p>Explore chemical reactions, elements and compounds.</p>
          <Link to="/quiz-selection?subject=Chemistry">
            Start Learning <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {assignments.length > 0 && (
        <>
          <div className="dashboard-section-heading" style={{ marginTop: "32px" }}>
            <h2>Teacher Assignments</h2>
            <Link to="/materials">Study Materials <ArrowRight size={16} /></Link>
          </div>

          <div className="learning-grid">
            {assignments.slice(0, 3).map((assignment) => (
              <div className="learning-card" key={assignment.id}>
                <span className="course-category">
                  <ClipboardList size={12} /> {assignment.subject} • {assignment.level}
                </span>
                <h3>{assignment.title}</h3>
                <p>
                  {assignment.description} (Target: {assignment.targetScore}% • Due{" "}
                  {assignment.dueDate})
                </p>
                <Link
                  to={`/quiz-selection?subject=${encodeURIComponent(assignment.subject)}`}
                >
                  Start Assignment <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="dashboard-footer-actions">
        <Link to="/quiz-history" className="primary-btn">
          Quiz History
        </Link>
        <Link to="/classroom-history" className="secondary-action-btn">
          Classroom History
        </Link>
        <Link to="/analytics" className="secondary-action-btn">
          View Performance Analytics
        </Link>
        <Link to="/profile" className="secondary-action-btn">
          My Profile & Capabilities
        </Link>
      </div>

    </DashboardLayout>
  );
};

export default StudentDashboard;
