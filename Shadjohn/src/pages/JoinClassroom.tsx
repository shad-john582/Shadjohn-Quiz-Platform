import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Users, Link2, ArrowRight, Radio, Sparkles } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import type { Classroom, Student } from "../types/classrooms";
import {
  addStudentToClassroom,
  findClassroomByInviteCode,
  findStudentInClassroom,
  getClassrooms,
  subscribeToClassroomSync,
} from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const extractInviteCode = (input: string): string => {
  const trimmed = input.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.includes("code=")) {
      const url = new URL(
        trimmed.startsWith("http") ? trimmed : `https://example.com/${trimmed}`
      );
      return url.searchParams.get("code") ?? trimmed;
    }
  } catch {
    // Fallback to raw trimmed code
  }
  return trimmed;
};

const JoinClassroom = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [inviteInput, setInviteInput] = useState(
    searchParams.get("code") ?? ""
  );
  const wasDismissed = searchParams.get("dismissed") === "1";
  const [error, setError] = useState(
    wasDismissed
      ? "The teacher dismissed the classroom session and exited everyone."
      : ""
  );
  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const competitions = getCompetitions();

  useEffect(() => {
    const refresh = () => setClassrooms(getClassrooms());
    const unsub = subscribeToClassroomSync(refresh);
    return unsub;
  }, []);

  const enrolledClassrooms = classrooms.filter((classroom) =>
    Boolean(findStudentInClassroom(classroom, user?.email, user?.name))
  );

  const handleJoinByCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const code = extractInviteCode(inviteInput);
    if (!code) {
      setError("Please enter an invite code or paste the invite link.");
      return;
    }

    const targetClassroom = findClassroomByInviteCode(code);
    if (!targetClassroom) {
      setError(
        "No classroom found with that invite code. Ask your teacher for the exact code or link."
      );
      return;
    }

    if (targetClassroom.dismissedAt) {
      setError(
        "This classroom is currently dismissed by the teacher. Wait for the teacher to re-open the class or start a new competition."
      );
      return;
    }

    const existingStudent = findStudentInClassroom(
      targetClassroom,
      user?.email,
      user?.name
    );

    if (!existingStudent && user) {
      const groupACount = targetClassroom.students.filter(
        (s) => s.group === "A"
      ).length;
      const groupBCount = targetClassroom.students.filter(
        (s) => s.group === "B"
      ).length;
      const assignedGroup: Student["group"] =
        groupACount <= groupBCount ? "A" : "B";

      const newStudent: Student = {
        id: createId(),
        name: user.name,
        email: user.email,
        studentId: `STU-${user.id.slice(-4)}`,
        group: assignedGroup,
      };
      addStudentToClassroom(targetClassroom.id, newStudent);
      setClassrooms(getClassrooms());
    }

    navigate(`/classroom-wall/${targetClassroom.id}`);
  };

  return (
    <DashboardLayout title="Classroom Wall & Invites" role="student">
      <div className="dashboard-welcome">
        <div>
          <h2>Enter Your Classroom Wall</h2>
          <p>
            Open a classroom your teacher added you to, or paste an invite link/code
            to join your group automatically.
          </p>
        </div>
      </div>

      <div className="content-card" style={{ marginBottom: "28px" }}>
        <h3 className="card-section-title">
          <Link2 size={20} /> Join with Teacher Invite Code or Link
        </h3>

        <form className="invite-join-form" onSubmit={handleJoinByCode}>
          <input
            type="text"
            placeholder="Paste invite link or enter code (e.g. SHAD-7K2P)"
            value={inviteInput}
            onChange={(e) => setInviteInput(e.target.value)}
          />
          <button type="submit" className="primary-btn">
            Enter Classroom Wall <ArrowRight size={18} />
          </button>
        </form>

        {error && <p className="form-error">{error}</p>}
      </div>

      <div className="dashboard-section-heading">
        <h2>Your Enrolled Classrooms</h2>
      </div>

      {enrolledClassrooms.length === 0 ? (
        <div className="empty-classrooms">
          <Users size={42} />
          <h2>No Classroom Assigned Yet</h2>
          <p>
            When a teacher enrolls your email (<strong>{user?.email}</strong>) into
            Group A or Group B, your classroom will appear here automatically—or
            enter an invite code above.
          </p>
        </div>
      ) : (
        <div className="learning-grid">
          {enrolledClassrooms.map((classroom) => {
            const membership = findStudentInClassroom(
              classroom,
              user?.email,
              user?.name
            );
            const classCompetitions = competitions.filter(
              (c) => c.classroomId === classroom.id
            );
            const latestComp = classCompetitions[classCompetitions.length - 1];

            return (
              <div className="learning-card" key={classroom.id}>
                <span className="course-category">
                  {membership?.group === "A"
                    ? "GROUP A"
                    : membership?.group === "B"
                      ? "GROUP B"
                      : "AWAITING GROUP"}
                </span>

                <h3>{classroom.name}</h3>
                <p>
                  Subject: <strong>{classroom.subject}</strong> • Teacher:{" "}
                  {classroom.teacherName || "Classroom Teacher"}
                </p>

                {latestComp && (
                  <p className="live-status-note">
                    <Sparkles size={14} /> Competition:{" "}
                    <strong>{latestComp.title}</strong> ({latestComp.status})
                  </p>
                )}

                <button
                  type="button"
                  className="primary-btn"
                  style={{ width: "100%", marginTop: "8px" }}
                  disabled={Boolean(classroom.dismissedAt)}
                  onClick={() => navigate(`/classroom-wall/${classroom.id}`)}
                >
                  <Radio size={17} />{" "}
                  {classroom.dismissedAt
                    ? "Class Dismissed (Waiting for Teacher)"
                    : "Enter Classroom Wall"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export default JoinClassroom;
