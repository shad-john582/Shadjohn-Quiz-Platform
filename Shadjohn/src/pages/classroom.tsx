import { useState, type FormEvent } from "react";
import {
  Plus,
  BookOpen,
  Users,
  Copy,
  Check,
  Radio,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import type { Classroom } from "../types/classrooms";
import {
  getClassrooms,
  addClassroom,
  saveClassrooms,
  generateInviteCode,
} from "../utils/classroomStorage";
import { SUBJECTS } from "../utils/platformData";
import { Modal } from "../components/modals/Modal";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import { EmptyState } from "../components/ui/EmptyState";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const Classrooms = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Classroom | null>(null);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [description, setDescription] = useState("");

  const handleCreateClassroom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !subject.trim()) {
      showToast("Missing fields", {
        description: "Please provide both a classroom name and subject.",
        variant: "warning",
      });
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
    setSubject(SUBJECTS[0]);
    setDescription("");
    setCreateOpen(false);
    showToast("Classroom created", {
      description: `${newClassroom.name} (${newClassroom.inviteCode}) is ready.`,
      variant: "success",
    });
  };

  const handleDeleteClassroom = () => {
    if (!deleteTarget) return;
    const remaining = classrooms.filter((c) => c.id !== deleteTarget.id);
    saveClassrooms(remaining);
    setClassrooms(remaining);
    showToast("Classroom deleted", {
      description: `"${deleteTarget.name}" has been removed.`,
      variant: "info",
    });
    setDeleteTarget(null);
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
    showToast("Invite link copied", {
      description: `Share code ${code} with your students.`,
      variant: "success",
    });
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4">
        <button
          type="button"
          onClick={() =>
            navigate(
              user?.role === "admin" ? "/admin-dashboard" : "/teacher-dashboard"
            )
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Classrooms
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create classrooms, organize Group A & Group B students, and run
            activities or optional competitions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Classroom
        </button>
      </div>

      {classrooms.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={28} />}
          title="Nothing here yet."
          description="Create your first classroom and start building an interactive learning experience with Group A and Group B."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={16} /> Create Classroom
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {classrooms.map((classroom) => (
            <div
              key={classroom.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                navigate(`/classroom/${classroom.id}`, {
                  state: { from: "/classroom" },
                })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  navigate(`/classroom/${classroom.id}`, {
                    state: { from: "/classroom" },
                  });
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <BookOpen size={22} />
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${classroom.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(classroom);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {classroom.name}
                </h2>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {classroom.subject}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                  {classroom.description ||
                    "Manage student groups, assessments, and classroom activities."}
                </p>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={15} className="text-blue-600" />
                    {classroom.students.length} Students
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {classroom.inviteCode}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleCopyInvite(e, classroom)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {copiedId === classroom.id ? (
                      <>
                        <Check size={13} className="text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Invite Link
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/classroom-wall/${classroom.id}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    <Radio size={13} /> Classroom Wall
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        size="md"
        title="Create a New Classroom"
        description="Provide a name, subject, and optional description for this class."
      >
        <form onSubmit={handleCreateClassroom} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Classroom Name
            </label>
            <input
              type="text"
              placeholder="e.g. SS2 Mathematics"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Subject
            </label>
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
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
              placeholder="Describe this classroom..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Classroom
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteClassroom}
        variant="danger"
        title="Delete Classroom?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All enrolled student records in this classroom will be removed.`}
        confirmLabel="Delete Classroom"
      />
    </div>
  );
};

export default Classrooms;
