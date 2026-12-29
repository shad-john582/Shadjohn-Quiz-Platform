import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle,
  FileText,
  Plus,
  Trash2,
  ExternalLink,
  UploadCloud,
  Play,
  ChevronRight,
  Send,
  Trophy,
  Eye,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import {
  SUBJECTS,
  addLearningMaterial,
  deleteLearningMaterial,
  getCompletedMaterialIds,
  getLearningMaterials,
  getPlatformSettings,
  toggleMaterialCompleted,
  type LearningMaterial,
  type QuizLevel,
} from "../utils/platformData";
import {
  addStudentMaterial,
  deleteStudentMaterial,
  getStudentMaterials,
  updateStudentMaterialResult,
  type StudentUploadedMaterial,
} from "../utils/materialQuizGenerator";
import { saveQuizAttempt } from "../utils/quizHistory";

const Materials = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canUploadTeacherMaterial =
    user?.role === "teacher" || user?.role === "admin";
  const passThreshold = getPlatformSettings().passThreshold;

  const [materials, setMaterials] =
    useState<LearningMaterial[]>(getLearningMaterials);
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    getCompletedMaterialIds(user?.id)
  );

  // Student personal reading materials + locally generated practice questions
  const [studentMaterials, setStudentMaterials] = useState<
    StudentUploadedMaterial[]
  >(getStudentMaterials);
  const [studentTitle, setStudentTitle] = useState("");
  const [studentSubject, setStudentSubject] = useState<string>(SUBJECTS[0]);
  const [studentContent, setStudentContent] = useState("");
  const [studentFileName, setStudentFileName] = useState("");
  const [studentFileMeta, setStudentFileMeta] = useState<{
    name: string;
    type: string;
    sizeKb: string;
  } | null>(null);
  const [studentFormError, setStudentFormError] = useState("");

  // Active generated quiz state for student material
  const [activeMaterial, setActiveMaterial] =
    useState<StudentUploadedMaterial | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [materialQuizResult, setMaterialQuizResult] = useState<{
    materialTitle: string;
    subject: string;
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
  } | null>(null);

  const [subjectFilter, setSubjectFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [showUploadForm, setShowUploadForm] = useState(false);

  // Upload form fields (Teacher / Admin)
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [level, setLevel] = useState<QuizLevel>("beginner");
  const [type, setType] = useState<LearningMaterial["type"]>("Notes");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");

  const filteredMaterials = materials.filter((item) => {
    const matchSubject =
      subjectFilter === "All" || item.subject === subjectFilter;
    const matchLevel = levelFilter === "All" || item.level === levelFilter;
    return matchSubject && matchLevel;
  });

  const handleUpload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !summary.trim() || !content.trim()) return;

    addLearningMaterial({
      title: title.trim(),
      subject,
      level,
      type,
      summary: summary.trim(),
      content: content.trim(),
      resourceUrl: resourceUrl.trim() || undefined,
      uploadedBy: user?.name ?? "Teacher",
    });

    setMaterials(getLearningMaterials());
    setTitle("");
    setSummary("");
    setContent("");
    setResourceUrl("");
    setShowUploadForm(false);
  };

  const handleDelete = (id: string) => {
    deleteLearningMaterial(id);
    setMaterials(getLearningMaterials());
  };

  const handleToggleCompleted = (id: string) => {
    setCompletedIds(toggleMaterialCompleted(id, user?.id));
  };

  const handleStudentFileSelect = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStudentFileName(file.name);
    setStudentFileMeta({
      name: file.name,
      type: file.type || "text/plain",
      sizeKb: `${Math.max(0.1, file.size / 1024).toFixed(1)} KB`,
    });
    if (!studentTitle.trim()) {
      setStudentTitle(file.name.replace(/\.[^/.]+$/, ""));
    }

    try {
      const text = await file.text();
      if (text.trim()) {
        setStudentContent(text.trim());
        setStudentFormError("");
      } else {
        setStudentFormError("The selected file appears empty. Paste your notes below.");
      }
    } catch {
      setStudentFormError("Could not read that file. Please paste your reading text below.");
    }
  };

  const handleClearSelectedFile = () => {
    setStudentFileName("");
    setStudentFileMeta(null);
  };

  const handleCreateStudentMaterial = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStudentFormError("");

    if (!studentTitle.trim() || studentContent.trim().length < 20) {
      setStudentFormError(
        "Please enter a title and at least one full sentence (20+ characters) of reading material to generate questions."
      );
      return;
    }

    const created = addStudentMaterial({
      title: studentTitle,
      subject: studentSubject,
      content: studentContent,
      fileName: studentFileName || undefined,
    });

    setStudentMaterials(getStudentMaterials());
    setStudentTitle("");
    setStudentContent("");
    setStudentFileName("");
    setStudentFileMeta(null);

    // Start immediately or highlight the newly generated quiz
    setActiveMaterial(created);
    setQuizIndex(0);
    setQuizAnswers({});
    setMaterialQuizResult(null);
  };

  const startMaterialQuiz = (material: StudentUploadedMaterial) => {
    setActiveMaterial(material);
    setQuizIndex(0);
    setQuizAnswers({});
    setMaterialQuizResult(null);
  };

  const handleSubmitMaterialQuiz = () => {
    if (!activeMaterial) return;

    const total = activeMaterial.questions.length;
    const score = activeMaterial.questions.filter(
      (q, idx) => quizAnswers[idx] === q.correctAnswer
    ).length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= passThreshold;

    updateStudentMaterialResult(activeMaterial.id, score, total, percentage);
    setStudentMaterials(getStudentMaterials());

    // Record in student quiz history so dashboard performance & Quiz History reveal stay in sync
    saveQuizAttempt(
      {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : Date.now().toString(),
        userId: user?.id,
        subject: `${activeMaterial.subject} (${activeMaterial.title})`,
        level: "uploaded-material",
        score,
        totalQuestions: total,
        percentage,
        passed,
        date: new Date().toISOString(),
        questions: activeMaterial.questions,
        answers: quizAnswers,
      },
      user?.id
    );

    setMaterialQuizResult({
      materialTitle: activeMaterial.title,
      subject: activeMaterial.subject,
      score,
      total,
      percentage,
      passed,
    });
    setActiveMaterial(null);
  };

  const handleDeleteStudentMaterial = (id: string) => {
    deleteStudentMaterial(id);
    setStudentMaterials(getStudentMaterials());
    if (activeMaterial?.id === id) {
      setActiveMaterial(null);
    }
  };

  return (
    <div className="page-container">
      <div className="classrooms-header">
        <div>
          <h1 className="page-heading">Learning Materials</h1>
          <p className="page-description">
            {canUploadTeacherMaterial
              ? "Upload and organize study guides, notes, and practice sheets for your students."
              : "Upload your own reading notes to generate practice questions, or study teacher-provided materials."}
          </p>
        </div>

        {canUploadTeacherMaterial && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => setShowUploadForm(!showUploadForm)}
          >
            <Plus size={18} />
            {showUploadForm ? "Close Form" : "Upload Material"}
          </button>
        )}
      </div>

      {/* TEACHER UPLOAD FORM */}
      {canUploadTeacherMaterial && showUploadForm && (
        <form
          className="classroom-form"
          style={{ maxWidth: "100%", marginBottom: "30px" }}
          onSubmit={handleUpload}
        >
          <h2>Upload Course Learning Material</h2>

          <div className="form-grid-two">
            <div>
              <label>Title</label>
              <input
                type="text"
                placeholder="e.g. Quadratic Equations Revision Guide"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Material Type</label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as LearningMaterial["type"])
                }
              >
                <option value="Notes">Notes</option>
                <option value="PDF Guide">PDF Guide</option>
                <option value="Video Summary">Video Summary</option>
                <option value="Practice Sheet">Practice Sheet</option>
              </select>
            </div>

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
              <label>Learning Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as QuizLevel)}
              >
                <option value="beginner">Beginner</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <label>Short Summary</label>
          <input
            type="text"
            placeholder="Brief overview of what students will learn"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            required
          />

          <label>Study Content / Notes</label>
          <textarea
            placeholder="Write key formulas, definitions, examples, or study tips..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <label>Optional External Link / Resource URL</label>
          <input
            type="url"
            placeholder="https://..."
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
          />

          <div className="classroom-form-actions">
            <button type="submit">Publish Material</button>
            <button type="button" onClick={() => setShowUploadForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* STUDENT PERSONAL READING MATERIAL UPLOAD & AUTO-GENERATED QUIZ */}
      {!canUploadTeacherMaterial && (
        <section className="student-material-hub">
          <div className="content-card" style={{ marginBottom: "24px" }}>
            <h2 className="card-section-title" style={{ marginBottom: "10px" }}>
              <UploadCloud size={22} /> Upload My Reading Material & Generate Quiz
            </h2>
            <p className="page-description" style={{ marginBottom: "18px" }}>
              Select a local <code>.txt</code> / <code>.md</code> file or paste
              your notes below. In this prototype, text is processed locally in
              your browser (not uploaded to a server or AI service) to create
              fill-in-the-blank practice questions stored in local storage.
            </p>

            <form
              className="classroom-form"
              style={{ maxWidth: "100%", marginBottom: 0, padding: "20px" }}
              onSubmit={handleCreateStudentMaterial}
            >
              <div className="form-grid-two">
                <div>
                  <label>Material Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Photosynthesis Chapter 3"
                    value={studentTitle}
                    onChange={(e) => setStudentTitle(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Subject</label>
                  <select
                    value={studentSubject}
                    onChange={(e) => setStudentSubject(e.target.value)}
                  >
                    {SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label>Select Local Text / Markdown File (optional)</label>
              <input
                type="file"
                accept=".txt,.md,.csv"
                onChange={handleStudentFileSelect}
              />
              {studentFileMeta && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                  <span>
                    Selected in browser: <strong>{studentFileMeta.name}</strong>{" "}
                    ({studentFileMeta.type}, {studentFileMeta.sizeKb})
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSelectedFile}
                    className="font-bold text-red-600 hover:underline dark:text-red-400"
                  >
                    Remove file
                  </button>
                </div>
              )}

              <label>Reading Material Content</label>
              <textarea
                placeholder="Paste or type your reading passage here (at least a few sentences work best)..."
                value={studentContent}
                onChange={(e) => setStudentContent(e.target.value)}
                required
              />

              {studentFormError && (
                <p className="form-error">{studentFormError}</p>
              )}

              <button type="submit" className="primary-btn">
                <Play size={17} /> Upload & Generate Questions
              </button>
            </form>
          </div>

          {/* ACTIVE GENERATED QUIZ RUNNER */}
          {activeMaterial && (
            <div className="content-card material-quiz-runner" style={{ marginBottom: "24px" }}>
              <div className="wall-live-banner">
                <span className="wall-status-pill live">
                  Generated Quiz • {activeMaterial.subject}
                </span>
                <strong>
                  {activeMaterial.title} — Question {quizIndex + 1} of{" "}
                  {activeMaterial.questions.length}
                </strong>
              </div>

              <div className="quiz-progress" style={{ marginBottom: "20px" }}>
                <div
                  className="quiz-progress-fill"
                  style={{
                    width: `${
                      ((quizIndex + 1) / activeMaterial.questions.length) * 100
                    }%`,
                  }}
                />
              </div>

              {(() => {
                const q = activeMaterial.questions[quizIndex];
                const picked = quizAnswers[quizIndex];
                const isLast = quizIndex === activeMaterial.questions.length - 1;

                return (
                  <>
                    <h3 className="wall-question-title">{q.question}</h3>

                    <div className="answer-options">
                      {q.options.map((opt, optIdx) => (
                        <button
                          type="button"
                          key={`${quizIndex}-${optIdx}`}
                          className={`answer-option ${
                            picked === optIdx ? "selected" : ""
                          }`}
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [quizIndex]: optIdx,
                            }))
                          }
                        >
                          <span className="option-letter">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          {opt}
                        </button>
                      ))}
                    </div>

                    <div className="quiz-navigation">
                      <button
                        type="button"
                        className="results-btn secondary"
                        onClick={() => setActiveMaterial(null)}
                      >
                        Cancel Quiz
                      </button>

                      {!isLast ? (
                        <button
                          type="button"
                          className="quiz-nav-btn next-btn"
                          disabled={picked === undefined}
                          onClick={() => setQuizIndex((prev) => prev + 1)}
                        >
                          Next Question <ChevronRight size={18} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="quiz-nav-btn submit-btn"
                          disabled={picked === undefined}
                          onClick={handleSubmitMaterialQuiz}
                        >
                          Submit Answers <Send size={18} />
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* PERFORMANCE ON UPLOADED MATERIAL */}
          {materialQuizResult && (
            <div className="content-card" style={{ marginBottom: "24px" }}>
              <div className="results-header" style={{ marginBottom: "18px" }}>
                <Trophy size={38} />
                <h2>Performance on Uploaded Material</h2>
                <p>
                  {materialQuizResult.materialTitle} ({materialQuizResult.subject})
                </p>
              </div>

              <div className="results-summary">
                <div className="result-score">
                  <h2>{materialQuizResult.percentage}%</h2>
                  <p>Your Score</p>
                </div>

                <div className="result-details">
                  <div>
                    <h3>
                      {materialQuizResult.score}/{materialQuizResult.total}
                    </h3>
                    <p>Correct Answers</p>
                  </div>
                  <div>
                    <h3>
                      {materialQuizResult.total - materialQuizResult.score}
                    </h3>
                    <p>Incorrect</p>
                  </div>
                </div>
              </div>

              <div
                className={`result-status ${
                  materialQuizResult.passed ? "passed" : "failed"
                }`}
              >
                <CheckCircle size={22} />
                <div>
                  <h2>
                    {materialQuizResult.passed
                      ? "Great Understanding of Your Material!"
                      : "Needs More Review"}
                  </h2>
                  <p>
                    This session has been saved to Quiz History where you can
                    reveal answers for any missed questions.
                  </p>
                </div>
              </div>

              <div className="dashboard-footer-actions" style={{ marginTop: "16px" }}>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => navigate("/quiz-history")}
                >
                  <Eye size={16} /> Go to Quiz History to Reveal Answers
                </button>
              </div>
            </div>
          )}

          {/* LIST OF STUDENT'S UPLOADED MATERIALS */}
          {studentMaterials.length > 0 && (
            <div style={{ marginBottom: "36px" }}>
              <h2 style={{ color: "#172554", marginBottom: "16px" }}>
                My Uploaded Reading Materials ({studentMaterials.length})
              </h2>

              <div className="materials-grid">
                {studentMaterials.map((item) => (
                  <article className="content-card material-card" key={item.id}>
                    <div className="material-badges">
                      <span className="course-category">
                        <FileText size={12} /> {item.subject}
                      </span>
                      <span className="material-type-pill">
                        {item.questions.length} Generated Qs
                      </span>
                    </div>

                    <h3>{item.title}</h3>
                    <div className="material-body">
                      {item.content.slice(0, 220)}
                      {item.content.length > 220 ? "..." : ""}
                    </div>

                    {item.lastPercentage !== undefined && (
                      <p className="live-status-note">
                        Last Attempt: {item.lastScore}/{item.lastTotal} (
                        {item.lastPercentage}%)
                      </p>
                    )}

                    <div className="material-actions">
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => startMaterialQuiz(item)}
                      >
                        <Play size={15} /> Attempt Generated Quiz
                      </button>

                      <button
                        type="button"
                        className="remove-question-btn"
                        onClick={() => handleDeleteStudentMaterial(item.id)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* COURSE / TEACHER MATERIALS */}
      <h2 style={{ color: "#172554", marginBottom: "14px" }}>
        Course Study Library
      </h2>

      <div className="filter-bar">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        >
          <option value="All">All Subjects</option>
          {SUBJECTS.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
        >
          <option value="All">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {filteredMaterials.length === 0 ? (
        <div className="empty-classrooms">
          <BookOpen size={42} />
          <h2>No Materials Match Your Filter</h2>
          <p>Try selecting another subject or level.</p>
        </div>
      ) : (
        <div className="materials-grid">
          {filteredMaterials.map((item) => {
            const isCompleted = completedIds.includes(item.id);
            return (
              <article className="content-card material-card" key={item.id}>
                <div className="material-badges">
                  <span className="course-category">
                    <FileText size={12} /> {item.subject} • {item.level}
                  </span>
                  <span className="material-type-pill">{item.type}</span>
                </div>

                <h3>{item.title}</h3>
                <p className="material-summary">{item.summary}</p>

                <div className="material-body">{item.content}</div>

                <div className="material-meta">
                  <span>By {item.uploadedBy}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="material-actions">
                  {item.resourceUrl && (
                    <a
                      href={item.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="results-btn secondary"
                    >
                      <ExternalLink size={15} /> Open Link
                    </a>
                  )}

                  {!canUploadTeacherMaterial && (
                    <button
                      type="button"
                      className={
                        isCompleted ? "primary-btn completed" : "results-btn secondary"
                      }
                      onClick={() => handleToggleCompleted(item.id)}
                    >
                      <CheckCircle size={15} />
                      {isCompleted ? "Completed" : "Mark as Read"}
                    </button>
                  )}

                  {canUploadTeacherMaterial && (
                    <button
                      type="button"
                      className="remove-question-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Materials;
