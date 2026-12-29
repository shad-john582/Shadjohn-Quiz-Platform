import { useState, type FormEvent } from "react";
import { Plus, Trash2, FileText, Pencil, Eye } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { useToast } from "../context/ToastContext";
import {
  SUBJECTS,
  addQuestionToBank,
  deleteQuestionFromBank,
  getQuestionBank,
  updateQuestionInBank,
  type BankQuestion,
  type QuizLevel,
} from "../utils/platformData";
import { Modal } from "../components/modals/Modal";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import { EmptyState } from "../components/ui/EmptyState";

const TeacherQuestions = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [questions, setQuestions] = useState<BankQuestion[]>(getQuestionBank);
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState<"All" | QuizLevel>("All");
  const [onlyCustom, setOnlyCustom] = useState(false);

  // Add / Edit modal or form state
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<QuizLevel>("beginner");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [learningTip, setLearningTip] = useState("");

  const [editingQuestion, setEditingQuestion] = useState<BankQuestion | null>(
    null
  );
  const [previewQuestion, setPreviewQuestion] = useState<BankQuestion | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<BankQuestion | null>(null);

  const filtered = questions.filter((q) => {
    const matchSubject = subjectFilter === "All" || q.subject === subjectFilter;
    const matchLevel = levelFilter === "All" || q.level === levelFilter;
    const matchCustom = !onlyCustom || Boolean(q.isCustom);
    return matchSubject && matchLevel && matchCustom;
  });

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const resetForm = () => {
    setEditingQuestion(null);
    setSubject(SUBJECTS[0]);
    setTopic("");
    setLevel("beginner");
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer(0);
    setExplanation("");
    setLearningTip("");
  };

  const handleSubmitQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !questionText.trim() ||
      options.some((opt) => !opt.trim()) ||
      !explanation.trim()
    ) {
      showToast("Incomplete question", {
        description:
          "Please fill in the question, all 4 answer options, and the explanation.",
        variant: "warning",
      });
      return;
    }

    if (editingQuestion) {
      updateQuestionInBank(editingQuestion.id, {
        subject,
        topic: topic.trim() || "General",
        level,
        question: questionText.trim(),
        options: options.map((opt) => opt.trim()),
        correctAnswer,
        explanation: explanation.trim(),
        learningTip: learningTip.trim() || undefined,
      });
      showToast("Question updated", {
        description: "Your changes have been saved to the question bank.",
        variant: "success",
      });
    } else {
      addQuestionToBank({
        subject,
        topic: topic.trim() || "General",
        level,
        question: questionText.trim(),
        options: options.map((opt) => opt.trim()),
        correctAnswer,
        explanation: explanation.trim(),
        learningTip: learningTip.trim() || undefined,
        createdBy: user?.name ?? "Teacher",
      });
      showToast("Question added", {
        description: "Saved to the bank and available in student quizzes.",
        variant: "success",
      });
    }

    setQuestions(getQuestionBank());
    resetForm();
  };

  const startEditing = (q: BankQuestion) => {
    setEditingQuestion(q);
    setSubject(q.subject);
    setTopic(q.topic ?? "");
    setLevel(q.level);
    setQuestionText(q.question);
    setOptions([...q.options]);
    setCorrectAnswer(q.correctAnswer);
    setExplanation(q.explanation);
    setLearningTip(q.learningTip ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteQuestionFromBank(deleteTarget.id);
    setQuestions(getQuestionBank());
    if (editingQuestion?.id === deleteTarget.id) {
      resetForm();
    }
    showToast("Question deleted", {
      description: "Removed from your custom question bank.",
      variant: "info",
    });
    setDeleteTarget(null);
  };

  return (
    <DashboardLayout
      title="Question Management"
      role="teacher"
      subtitle="Create, preview, edit, and organize quiz questions across subjects."
    >
      <form
        className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
        onSubmit={handleSubmitQuestion}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Plus size={20} className="text-blue-600" />
            {editingQuestion ? "Edit Custom Question" : "Add Question to Bank"}
          </h2>
          {editingQuestion && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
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
              Topic
            </label>
            <input
              type="text"
              placeholder="e.g. Linear Equations"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Difficulty Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as QuizLevel)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="beginner">Beginner</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Question Prompt
          </label>
          <textarea
            rows={2}
            placeholder="Enter your question..."
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((opt, idx) => (
            <div key={idx}>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Option {String.fromCharCode(65 + idx)}
              </label>
              <input
                type="text"
                placeholder={`Enter option ${String.fromCharCode(65 + idx)}`}
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Correct Option
            </label>
            <select
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value={0}>Option A</option>
              <option value={1}>Option B</option>
              <option value={2}>Option C</option>
              <option value={3}>Option D</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Optional Learning Tip
            </label>
            <input
              type="text"
              placeholder="Short study tip shown in Learn More"
              value={learningTip}
              onChange={(e) => setLearningTip(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Explanation
          </label>
          <textarea
            rows={2}
            placeholder="Explain why this answer is correct..."
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
        >
          {editingQuestion ? "Update Question" : "Save to Question Bank"}
        </button>
      </form>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <select
            aria-label="Filter questions by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="All">All Subjects ({questions.length})</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter questions by difficulty"
            value={levelFilter}
            onChange={(e) =>
              setLevelFilter(e.target.value as "All" | QuizLevel)
            }
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="All">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="advanced">Advanced</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <input
              type="checkbox"
              checked={onlyCustom}
              onChange={(e) => setOnlyCustom(e.target.checked)}
            />
            Custom Only
          </label>
        </div>

        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing {filtered.length} questions
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText size={26} />}
          title="No questions match this filter"
          description="Try another subject or create your first custom question using the form above."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((q, index) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    {q.subject} • {q.level}
                  </span>
                  {q.topic && (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {q.topic}
                    </span>
                  )}
                  {q.isCustom && (
                    <span className="rounded-lg bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                      Teacher Created
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewQuestion(q)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <Eye size={13} /> Preview
                  </button>
                  {q.isCustom && (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditing(q)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(q)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                {index + 1}. {q.question}
              </h3>

              <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                Correct Answer:{" "}
                <strong>
                  Option {String.fromCharCode(65 + q.correctAnswer)} (
                  {q.options[q.correctAnswer]})
                </strong>
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Explanation: {q.explanation}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={previewQuestion !== null}
        onClose={() => setPreviewQuestion(null)}
        size="md"
        title="Question Preview"
        description={`${previewQuestion?.subject} • ${previewQuestion?.level}`}
      >
        {previewQuestion && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {previewQuestion.question}
            </h3>
            <div className="space-y-2">
              {previewQuestion.options.map((opt, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                    idx === previewQuestion.correctAnswer
                      ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                      : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  <strong className="mr-2">
                    {String.fromCharCode(65 + idx)}.
                  </strong>
                  {opt}
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <strong>Explanation:</strong> {previewQuestion.explanation}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        variant="danger"
        title="Delete Question?"
        message="This custom question will be permanently removed from your local question bank."
        confirmLabel="Delete Question"
      />
    </DashboardLayout>
  );
};

export default TeacherQuestions;
