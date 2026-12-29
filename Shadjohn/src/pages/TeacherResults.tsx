import { useState, type FormEvent } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Plus, Trash2, Users, ClipboardList, Trophy } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { getClassrooms } from "../utils/classroomStorage";
import {
  getCompetitions,
  getGroupCompetitionStats,
} from "../utils/competitionStorage";
import { getQuizHistory } from "../utils/quizHistory";
import {
  SUBJECTS,
  addAssignment,
  deleteAssignment,
  getAssignments,
  type AssignmentItem,
  type QuizLevel,
} from "../utils/platformData";

const TeacherResults = () => {
  const { user } = useAuth();
  const classrooms = getClassrooms();
  const competitions = getCompetitions();
  const quizHistory = getQuizHistory();

  const [assignments, setAssignments] =
    useState<AssignmentItem[]>(getAssignments);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [level, setLevel] = useState<QuizLevel>("beginner");
  const [dueDate, setDueDate] = useState("2026-12-31");
  const [targetScore, setTargetScore] = useState(70);
  const [description, setDescription] = useState("");

  const handleCreateAssignment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;

    addAssignment({
      title: title.trim(),
      subject,
      level,
      dueDate,
      targetScore,
      description: description.trim(),
      createdBy: user?.name ?? "Teacher",
    });

    setAssignments(getAssignments());
    setTitle("");
    setDescription("");
  };

  const handleDeleteAssignment = (id: string) => {
    deleteAssignment(id);
    setAssignments(getAssignments());
  };

  const competitionChartData = competitions.map((comp) => {
    const stats = getGroupCompetitionStats(comp);
    return {
      name: comp.title.slice(0, 16),
      GroupA: stats.A.avgPercentage,
      GroupB: stats.B.avgPercentage,
    };
  });

  const enrolledStudents = classrooms.flatMap((classroom) =>
    classroom.students.map((student) => ({
      ...student,
      classroomName: classroom.name,
      subject: classroom.subject,
    }))
  );

  return (
    <DashboardLayout title="Monitoring, Assignments & Reports" role="teacher">
      <div className="dashboard-welcome">
        <div>
          <h2>Class & Group Performance Reports</h2>
          <p>
            Manage student assignments, monitor enrolled learners, and compare
            Group A vs Group B competition results.
          </p>
        </div>
      </div>

      {/* Group A vs B Competition Chart */}
      <div className="content-card" style={{ marginBottom: "28px" }}>
        <h3 className="card-section-title">
          <Trophy size={20} /> Competition Group Performance (Average %)
        </h3>

        {competitions.length === 0 ? (
          <p className="page-description">
            No classroom competitions yet. Create a competition inside a
            classroom to see Group A vs Group B performance reports here.
          </p>
        ) : (
          <div style={{ width: "100%", height: 280, marginTop: "14px" }}>
            <ResponsiveContainer>
              <BarChart data={competitionChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="GroupA" name="Group A (%)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="GroupB" name="Group B (%)" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Assignment Management */}
      <div className="profile-grid" style={{ marginBottom: "28px" }}>
        <form className="classroom-form" onSubmit={handleCreateAssignment}>
          <h2>
            <Plus size={20} /> Create Assignment
          </h2>

          <label>Assignment Title</label>
          <input
            type="text"
            placeholder="e.g. Algebra Practice Set"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="form-grid-two">
            <div>
              <label>Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as QuizLevel)}
              >
                <option value="beginner">Beginner</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Target Score (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <label>Instructions</label>
          <textarea
            placeholder="Describe what students should complete..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button type="submit" className="primary-btn">
            Publish Assignment
          </button>
        </form>

        <div className="content-card">
          <h2 style={{ color: "#172554", marginBottom: "16px" }}>
            <ClipboardList size={20} /> Active Assignments ({assignments.length})
          </h2>

          {assignments.length === 0 ? (
            <p className="page-description">No assignments published yet.</p>
          ) : (
            <div className="assignments-stack">
              {assignments.map((item) => (
                <div className="assignment-row-card" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>
                      {item.subject} ({item.level}) • Target: {item.targetScore}% •
                      Due: {item.dueDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="remove-question-btn"
                    onClick={() => handleDeleteAssignment(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Student Monitoring */}
      <div className="content-card" style={{ marginBottom: "28px" }}>
        <h3 className="card-section-title">
          <Users size={20} /> Student Monitoring ({enrolledStudents.length} Enrolled)
        </h3>

        {enrolledStudents.length === 0 ? (
          <p className="page-description">
            Enroll students inside a classroom to monitor their group assignments
            and quiz activity.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Email</th>
                  <th>Classroom</th>
                  <th>Group</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map((student) => (
                  <tr key={`${student.classroomName}-${student.id}`}>
                    <td>{student.name}</td>
                    <td>{student.studentId}</td>
                    <td>{student.email}</td>
                    <td>{student.classroomName}</td>
                    <td>
                      <span className="role-pill">
                        {student.group === "unassigned"
                          ? "Unassigned"
                          : `Group ${student.group}`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Self-Practice Quiz Attempts */}
      <div className="content-card">
        <h3 className="card-section-title">
          Recent Individual Quiz Attempts ({quizHistory.length})
        </h3>
        {quizHistory.length === 0 ? (
          <p className="page-description">No self-practice quiz attempts recorded yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Level</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {quizHistory.slice(0, 10).map((attempt) => (
                  <tr key={attempt.id}>
                    <td>{attempt.subject}</td>
                    <td>{attempt.level}</td>
                    <td>
                      {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                    </td>
                    <td>{attempt.passed ? "Passed" : "Needs Review"}</td>
                    <td>{new Date(attempt.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherResults;
