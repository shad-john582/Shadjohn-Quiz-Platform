import { useState } from "react";
import { Plus, BookOpen, Users, Copy, Check, Radio } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/Authcontext";
import type { Classroom } from "../types/classrooms";
import {
  getClassrooms,
  addClassroom,
  generateInviteCode,
} from "../utils/classroomStorage";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const Classrooms = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const handleCreateClassroom = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !subject.trim()) {
      alert("Please provide a classroom name and subject.");
      return;
    }

    const newClassroom: Classroom = {
      id: createId(),
      name: name.trim(),
      subject: subject.trim(),
      description: description.trim(),
      inviteCode: generateInviteCode(),
      teacherName: user?.name ?? "Classroom Teacher",
      teacherEmail: user?.email,
      createdAt: new Date().toISOString(),
      students: [],
    };

    addClassroom(newClassroom);
    setClassrooms(getClassrooms());

    setName("");
    setSubject("");
    setDescription("");
    setShowForm(false);
  };

  const handleCopyInvite = (
    event: React.MouseEvent,
    classroom: Classroom
  ) => {
    event.stopPropagation();
    const code = classroom.inviteCode ?? classroom.id;
    const inviteUrl = `${window.location.origin}/join-classroom?code=${encodeURIComponent(code)}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    }
    setCopiedId(classroom.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="classrooms-page">
      <div className="classrooms-header">
        <div>
          <h1>My Classrooms</h1>
          <p>Create classrooms, manage Group A & B, and launch live competitions.</p>
        </div>

        <button
          className="create-classroom-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Create Classroom
        </button>
      </div>

      {showForm && (
        <form
          className="classroom-form"
          onSubmit={handleCreateClassroom}
        >
          <h2>Create a New Classroom</h2>

          <label>Classroom Name</label>
          <input
            type="text"
            placeholder="e.g. SS2 Mathematics"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label>Subject</label>
          <input
            type="text"
            placeholder="e.g. Mathematics"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Describe this classroom..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <div className="classroom-form-actions">
            <button type="submit">
              Save Classroom
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="classrooms-grid">
        {classrooms.length === 0 ? (
          <div className="empty-classrooms">
            <BookOpen size={45} />
            <h2>No Classrooms Yet</h2>
            <p>Create your first classroom to get started.</p>
          </div>
        ) : (
          classrooms.map((classroom) => (
            <div
              className="classroom-card"
              key={classroom.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/classroom/${classroom.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  navigate(`/classroom/${classroom.id}`);
                }
              }}
            >
              <div className="classroom-icon">
                <BookOpen size={25} />
              </div>

              <h2>{classroom.name}</h2>

              <p className="classroom-subject">
                {classroom.subject}
              </p>

              <p>{classroom.description || "Manage students and group competitions."}</p>

              <div className="classroom-students">
                <Users size={18} />
                {classroom.students.length} Students
              </div>

              <div className="classroom-invite-row">
                <span className="invite-code-pill">
                  Code: {classroom.inviteCode}
                </span>

                <button
                  type="button"
                  className="copy-invite-btn"
                  onClick={(e) => handleCopyInvite(e, classroom)}
                >
                  {copiedId === classroom.id ? (
                    <>
                      <Check size={14} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Invite Link
                    </>
                  )}
                </button>
              </div>

              <div className="classroom-card-footer">
                <p className="classroom-date">
                  Created: {new Date(classroom.createdAt).toLocaleDateString()}
                </p>

                <button
                  type="button"
                  className="wall-shortcut-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/classroom-wall/${classroom.id}`);
                  }}
                >
                  <Radio size={14} /> Wall
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Classrooms;
