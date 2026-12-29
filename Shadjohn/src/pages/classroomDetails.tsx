import { useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Copy,
  Check,
  Radio,
  Pencil,
  Trash2,
  Trophy,
} from "lucide-react";

import type { Classroom, Student, StudentGroup } from "../types/classrooms";
import {
  getClassrooms,
  saveClassrooms,
} from "../utils/classroomStorage";
import { SUBJECTS } from "../utils/platformData";
import { useToast } from "../context/ToastContext";
import { Modal } from "../components/modals/Modal";
import { ConfirmModal } from "../components/modals/ConfirmModal";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const ClassroomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const returnPath =
    (location.state as { from?: string } | null)?.from || "/classroom";
  const returnLabel =
    returnPath === "/teacher-dashboard"
      ? "Back to Teacher Dashboard"
      : "Back to Classrooms";

  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const classroom = classrooms.find((item) => item.id === id) ?? null;

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [editClassOpen, setEditClassOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<Student | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [initialGroup, setInitialGroup] = useState<StudentGroup>("unassigned");
  const [copied, setCopied] = useState(false);

  const [editName, setEditName] = useState(classroom?.name ?? "");
  const [editSubject, setEditSubject] = useState(classroom?.subject ?? "");
  const [editDesc, setEditDesc] = useState(classroom?.description ?? "");

  const handleAddStudent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!classroom || !name.trim() || !email.trim() || !studentId.trim()) {
      showToast("Incomplete student details", {
        description: "Please enter name, email, and student ID.",
        variant: "warning",
      });
      return;
    }

    const newStudent: Student = {
      id: createId(),
      name: name.trim(),
      email: email.trim(),
      studentId: studentId.trim(),
      group: initialGroup,
    };

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id
        ? { ...classroom, students: [...classroom.students, newStudent] }
        : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);

    setName("");
    setEmail("");
    setStudentId("");
    setInitialGroup("unassigned");
    setAddStudentOpen(false);
    showToast("Student enrolled", {
      description: `${newStudent.name} was added to ${classroom.name}.`,
      variant: "success",
    });
  };

  const handleGroupChange = (
    targetStudentId: string,
    group: Student["group"]
  ) => {
    if (!classroom) return;

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id
        ? {
            ...classroom,
            students: classroom.students.map((student) =>
              student.id === targetStudentId ? { ...student, group } : student
            ),
          }
        : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);
    showToast("Group updated", {
      description:
        group === "unassigned"
          ? "Moved student to unassigned."
          : `Assigned student to Group ${group}.`,
      variant: "info",
    });
  };

  const handleConfirmRemoveStudent = () => {
    if (!classroom || !removeTarget) return;

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id
        ? {
            ...classroom,
            students: classroom.students.filter(
              (s) => s.id !== removeTarget.id
            ),
          }
        : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);
    showToast("Student removed", {
      description: `${removeTarget.name} was removed from ${classroom.name}.`,
      variant: "info",
    });
    setRemoveTarget(null);
  };

  const handleSaveClassroomEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!classroom || !editName.trim() || !editSubject.trim()) return;

    const updatedClassrooms = classrooms.map((item) =>
      item.id === classroom.id
        ? {
            ...classroom,
            name: editName.trim(),
            subject: editSubject.trim(),
            description: editDesc.trim(),
          }
        : item
    );

    saveClassrooms(updatedClassrooms);
    setClassrooms(updatedClassrooms);
    setEditClassOpen(false);
    showToast("Classroom updated", {
      description: "Classroom details have been saved.",
      variant: "success",
    });
  };

  if (!classroom) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Classroom not found.
        </h2>
        <button
          type="button"
          onClick={() => navigate(returnPath)}
          className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          {returnLabel}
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
    showToast("Invite link copied", {
      description: `Code: ${inviteCode}`,
      variant: "success",
    });
    window.setTimeout(() => setCopied(false), 2000);
  };

  const groupA = classroom.students.filter((student) => student.group === "A");
  const groupB = classroom.students.filter((student) => student.group === "B");
  const unassigned = classroom.students.filter(
    (student) => student.group === "unassigned"
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(returnPath)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
      >
        <ArrowLeft size={16} />
        {returnLabel}
      </button>

      {/* Classroom Header */}
      <div className="mb-7 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              {classroom.subject}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Users size={13} /> {classroom.students.length} Students
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {classroom.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {classroom.description ||
              "Organize students into Group A and Group B for class activities, assessments, or optional competitions."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Invite Code: <strong className="font-mono">{inviteCode}</strong>
            </span>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? "Copied Link" : "Copy Invite Link"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditName(classroom.name);
              setEditSubject(classroom.subject);
              setEditDesc(classroom.description);
              setEditClassOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Pencil size={14} /> Edit Classroom
          </button>

          <button
            type="button"
            onClick={() => setAddStudentOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <UserPlus size={15} /> Add Student
          </button>
        </div>
      </div>

      {/* Regular Classroom Groups: Group A & Group B */}
      <div className="mb-7 grid gap-5 md:grid-cols-2">
        {[
          {
            label: "Group A",
            members: groupA,
            otherGroup: "B" as StudentGroup,
            accent:
              "border-blue-200 dark:border-blue-900/50",
            pill: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
          },
          {
            label: "Group B",
            members: groupB,
            otherGroup: "A" as StudentGroup,
            accent:
              "border-violet-200 dark:border-violet-900/50",
            pill: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
          },
        ].map((grp) => (
          <div
            key={grp.label}
            className={`rounded-2xl border bg-white p-5 shadow-2xs dark:bg-slate-900 ${grp.accent}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <span className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${grp.pill}`}>
                  Classroom Team
                </span>
                <h2 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  {grp.label} ({grp.members.length})
                </h2>
              </div>
            </div>

            {grp.members.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                No students assigned to {grp.label} yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {grp.members.map((student) => (
                  <div
                    key={student.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-sm text-slate-900 dark:text-white">
                        {student.name}
                      </strong>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {student.studentId} • {student.email}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleGroupChange(student.id, grp.otherGroup)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Move to {grp.otherGroup}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${student.name}`}
                        onClick={() => setRemoveTarget(student)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Unassigned Students */}
      <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Students Awaiting Group Assignment ({unassigned.length})
        </h2>

        {unassigned.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            All enrolled students are currently assigned to Group A or Group B.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {unassigned.map((student) => (
              <div
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <strong className="text-sm text-slate-900 dark:text-white">
                    {student.name}
                  </strong>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {student.studentId} • {student.email}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleGroupChange(student.id, "A")}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Assign Group A
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGroupChange(student.id, "B")}
                    className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                  >
                    Assign Group B
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${student.name}`}
                    onClick={() => setRemoveTarget(student)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Classroom Activities & Optional Competition Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Classroom Activities & Optional Group Competition
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use Group A and Group B for regular classroom study, or optionally
            launch a group quiz competition (single-device / same-browser
            prototype mode).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={groupA.length === 0 || groupB.length === 0}
            onClick={() => navigate(`/classroom/${classroom.id}/competition`)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Trophy size={15} className="text-amber-600" />
            Optional Group Competition
          </button>

          <button
            type="button"
            onClick={() => navigate(`/classroom-wall/${classroom.id}`)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Radio size={15} />
            Open Classroom Wall
          </button>
        </div>
      </div>

      {/* Add Student Modal */}
      <Modal
        isOpen={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        size="md"
        title="Enroll Student in Classroom"
        description={`Add a student to ${classroom.name} and optionally assign their group.`}
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Student Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter student's full name"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Student Email (matches login email)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Student ID
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. STU-001"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Group Assignment
              </label>
              <select
                value={initialGroup}
                onChange={(e) =>
                  setInitialGroup(e.target.value as StudentGroup)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="unassigned">Assign Later</option>
                <option value="A">Group A</option>
                <option value="B">Group B</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setAddStudentOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Add Student
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Classroom Modal */}
      <Modal
        isOpen={editClassOpen}
        onClose={() => setEditClassOpen(false)}
        size="md"
        title="Edit Classroom Details"
      >
        <form onSubmit={handleSaveClassroomEdit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Classroom Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Subject
            </label>
            <select
              value={editSubject}
              onChange={(e) => setEditSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Description
            </label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditClassOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Remove Student Confirmation */}
      <ConfirmModal
        isOpen={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleConfirmRemoveStudent}
        variant="danger"
        title="Remove Student?"
        message={`Remove ${removeTarget?.name} from ${classroom.name}?`}
        confirmLabel="Remove Student"
      />
    </div>
  );
};

export default ClassroomDetails;
