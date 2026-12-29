import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users, UserPlus, Copy, Check, Radio } from "lucide-react";

import type { Classroom, Student } from "../types/classrooms";
import {
  getClassrooms,
  saveClassrooms,
} from "../utils/classroomStorage";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const ClassroomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const classroom = classrooms.find((item) => item.id === id) ?? null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAddStudent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!classroom) return;

    const newStudent: Student = {
      id: createId(),
      name: name.trim(),
      email: email.trim(),
      studentId: studentId.trim(),
      group: "unassigned",
    };

    const updatedClassroom = {
      ...classroom,
      students: [...classroom.students, newStudent],
    };

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id ? updatedClassroom : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);

    setName("");
    setEmail("");
    setStudentId("");
  };

  const handleGroupChange = (
    targetStudentId: string,
    group: Student["group"]
  ) => {
    if (!classroom) return;

    const updatedClassroom = {
      ...classroom,
      students: classroom.students.map((student) =>
        student.id === targetStudentId
          ? { ...student, group }
          : student
      ),
    };

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id ? updatedClassroom : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);
  };

  if (!classroom) {
    return (
      <div className="classrooms-page">
        <h2>Classroom not found.</h2>
        <button onClick={() => navigate("/classroom")}>
          Go Back
        </button>
      </div>
    );
  }

  const inviteCode = classroom.inviteCode ?? classroom.id;
  const inviteLink = `${window.location.origin}/join-classroom?code=${encodeURIComponent(inviteCode)}`;

  const handleCopyInvite = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const groupA = classroom.students.filter(
    (student) => student.group === "A"
  );

  const groupB = classroom.students.filter(
    (student) => student.group === "B"
  );

  const unassigned = classroom.students.filter(
    (student) => student.group === "unassigned"
  );

  return (
    <div className="classroom-details-page">
      <button
        className="back-btn"
        onClick={() => navigate("/classroom")}
      >
        <ArrowLeft size={18} />
        Back to Classrooms
      </button>

      <div className="classroom-details-header">
        <div>
          <h1>{classroom.name}</h1>
          <p>{classroom.subject}</p>
          <p>{classroom.description}</p>
          <div className="classroom-invite-banner">
            <span>
              Student Invite Code: <strong>{inviteCode}</strong>
            </span>
            <button
              type="button"
              className="copy-invite-btn"
              onClick={handleCopyInvite}
            >
              {copied ? (
                <>
                  <Check size={14} /> Copied Invite Link
                </>
              ) : (
                <>
                  <Copy size={14} /> Copy Invite Link
                </>
              )}
            </button>
          </div>
        </div>

        <div className="student-count">
          <Users size={20} />
          {classroom.students.length} Students
        </div>
      </div>

      <form
        className="classroom-form"
        onSubmit={handleAddStudent}
      >
        <h2>
          <UserPlus size={20} />
          Enroll Student
        </h2>

        <label>Student Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter student's full name"
          required
        />

        <label>Student Email (matches student login email)</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter student's email"
          required
        />

        <label>Student ID</label>
        <input
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Enter student ID (e.g. STU-001)"
          required
        />

        <button type="submit">Add Student to Classroom</button>
      </form>

      <div className="student-groups">
        <div className="student-group-card group-a">
          <h2>Group A (Permanent Assignment)</h2>
          <p>{groupA.length} Members</p>

          {groupA.map((student) => (
            <div className="student-row" key={student.id}>
              <div>
                <strong>{student.name}</strong>
                <p>{student.studentId} • {student.email}</p>
              </div>

              <button
                onClick={() => handleGroupChange(student.id, "B")}
              >
                Move to B
              </button>
            </div>
          ))}
        </div>

        <div className="student-group-card group-b">
          <h2>Group B (Permanent Assignment)</h2>
          <p>{groupB.length} Members</p>

          {groupB.map((student) => (
            <div className="student-row" key={student.id}>
              <div>
                <strong>{student.name}</strong>
                <p>{student.studentId} • {student.email}</p>
              </div>

              <button
                onClick={() => handleGroupChange(student.id, "A")}
              >
                Move to A
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="unassigned-students">
        <h2>Students Awaiting Group Assignment</h2>

        {unassigned.length === 0 ? (
          <p>All students have been assigned to a group.</p>
        ) : (
          unassigned.map((student) => (
            <div className="student-row" key={student.id}>
              <div>
                <strong>{student.name}</strong>
                <p>{student.studentId} • {student.email}</p>
              </div>

              <div className="group-actions">
                <button
                  onClick={() => handleGroupChange(student.id, "A")}
                >
                  Assign to A
                </button>

                <button
                  onClick={() => handleGroupChange(student.id, "B")}
                >
                  Assign to B
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="classroom-action-bar">
        <button
          className="start-competition-btn"
          disabled={groupA.length === 0 || groupB.length === 0}
          onClick={() =>
            navigate(`/classroom/${classroom.id}/competition`)
          }
        >
          Manage & Start Group Competition
        </button>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate(`/classroom-wall/${classroom.id}`)}
        >
          <Radio size={18} />
          Open Live Classroom Wall
        </button>
      </div>
    </div>
  );
};

export default ClassroomDetails;
