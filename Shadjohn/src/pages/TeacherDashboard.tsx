import { useState, type FormEvent } from "react";
import {
  Users,
  BookOpen,
  ClipboardList,
  FileQuestion,
  Plus,
  ArrowRight,
  Radio,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import {
  addClassroom,
  generateInviteCode,
  getClassrooms,
} from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";
import {
  getAssignments,
  getQuestionBank,
  SUBJECTS,
} from "../utils/platformData";
import type { Classroom } from "../types/classrooms";
import { Modal } from "../components/modals/Modal";
import { EmptyState } from "../components/ui/EmptyState";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [classrooms, setClassrooms] = useState<Classroom[]>(getClassrooms);
  const competitions = getCompetitions();
  const assignments = getAssignments();
  const allQuestions = getQuestionBank();
  const customQuestions = allQuestions.filter((q) => q.isCustom);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [description, setDescription] = useState("");

  const totalStudents = classrooms.reduce(
    (sum, classroom) => sum + classroom.students.length,
    0
  );

  const statistics = [
    {
      title: "Classrooms",
      value: String(classrooms.length),
      sub: "Active learning spaces",
      icon: BookOpen,
      tone: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
      title: "Enrolled Students",
      value: String(totalStudents),
      sub: "Across Group A & Group B",
      icon: Users,
      tone: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
    },
    {
      title: "Assignments & Competitions",
      value: String(assignments.length + competitions.length),
      sub: `${assignments.length} assignments • ${competitions.length} competitions`,
      icon: ClipboardList,
      tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      title: "Custom Questions",
      value: String(customQuestions.length),
      sub: `${allQuestions.length} total in bank`,
      icon: FileQuestion,
      tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
  ];

  const handleCreateClassroom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !subject.trim()) {
      showToast("Missing details", {
        description: "Please enter both a classroom name and subject.",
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
      description: `${newClassroom.name} is ready for student enrollment.`,
      variant: "success",
    });
  };

  return (
    <DashboardLayout
      title="Teacher Dashboard"
      role="teacher"
      subtitle="Organize classrooms, Group A & B rosters, custom questions, and assessments."
    >
      <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-md lg:flex-row lg:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Welcome to Your Teaching Workspace
          </h2>
          <p className="mt-1 max-w-xl text-sm text-blue-100">
            Create classrooms, organize students into Group A and Group B,
            author questions, and run optional group competitions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-900 shadow-xs hover:bg-blue-50"
          >
            <Plus size={17} /> Create Classroom
          </button>
          <Link
            to="/teacher-questions"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            Create Questions
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statistics.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
            >
              <stat.icon size={20} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stat.value}
            </p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {stat.title}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {stat.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Classroom Overview */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Your Classrooms
        </h2>
        <Link
          to="/classroom"
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
        >
          View All Classrooms <ArrowRight size={14} />
        </Link>
      </div>

      {classrooms.length === 0 ? (
        <div className="mb-8">
          <EmptyState
            icon={<BookOpen size={26} />}
            title="No classrooms created yet"
            description="Create your first classroom to enroll students, assign Group A & Group B, and organize assessments."
            action={
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} /> Create Classroom
              </button>
            }
          />
        </div>
      ) : (
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classrooms.slice(0, 6).map((classroom) => {
            const groupACount = classroom.students.filter(
              (s) => s.group === "A"
            ).length;
            const groupBCount = classroom.students.filter(
              (s) => s.group === "B"
            ).length;

            return (
              <div
                key={classroom.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      {classroom.subject}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {classroom.students.length} students
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                    {classroom.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {classroom.description ||
                      "Classroom workspace for student groups, assessments, and optional competitions."}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Group A: {groupACount}</span>
                    <span>Group B: {groupBCount}</span>
                    <span>Code: {classroom.inviteCode}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/classroom/${classroom.id}`, {
                          state: { from: "/teacher-dashboard" },
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Manage Classroom <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/classroom-wall/${classroom.id}`)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Radio size={13} /> Wall
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Assessments & Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Assessments & Assignments
            </h3>
            <Link
              to="/teacher-results"
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              Manage All
            </Link>
          </div>
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No assignments published yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {assignments.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.subject} ({item.level}) • Target {item.targetScore}%
                      • Due {item.dueDate}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Quick Teacher Actions
          </h3>
          <div className="mt-3 flex flex-col gap-2.5">
            <Link
              to="/teacher-questions"
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Manage Question Bank</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/teacher-results"
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Assignments & Group Reports</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/materials"
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Upload Course Materials</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Create Classroom Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        size="md"
        title="Create a New Classroom"
        description="Set up a classroom space to enroll students into Group A and Group B."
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
              onChange={(e) => setName(e.target.value)}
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
              onChange={(e) => setSubject(e.target.value)}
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
              placeholder="Describe the focus or class level..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              Create Classroom
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default TeacherDashboard;
