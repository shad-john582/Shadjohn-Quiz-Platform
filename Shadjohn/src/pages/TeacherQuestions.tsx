import { useState, type FormEvent } from "react";
import { Plus, Trash2, FileText } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import {
  SUBJECTS,
  addQuestionToBank,
  deleteQuestionFromBank,
  getQuestionBank,
  type BankQuestion,
  type QuizLevel,
} from "../utils/platformData";

const TeacherQuestions = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<BankQuestion[]>(getQuestionBank);
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState<"All" | QuizLevel>("All");

  // Add question form state
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [level, setLevel] = useState<QuizLevel>("beginner");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [explanation, setExplanation] = useState("");

  const filtered = questions.filter((q) => {
    const matchSubject = subjectFilter === "All" || q.subject === subjectFilter;
    const matchLevel = levelFilter === "All" || q.level === levelFilter;
    return matchSubject && matchLevel;
  });

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleAddQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !questionText.trim() ||
      options.some((opt) => !opt.trim()) ||
      !explanation.trim()
    ) {
      alert("Please fill in the question, all 4 options, and the explanation.");
      return;
    }

    addQuestionToBank({
      subject,
      level,
      question: questionText.trim(),
      options: options.map((opt) => opt.trim()),
      correctAnswer,
      explanation: explanation.trim(),
      createdBy: user?.name ?? "Teacher",
    });

    setQuestions(getQuestionBank());
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer(0);
    setExplanation("");
  };

  const handleDelete = (id: string) => {
    deleteQuestionFromBank(id);
    setQuestions(getQuestionBank());
  };

  return (
    <DashboardLayout title="Question Bank" role="teacher">
      <div className="dashboard-welcome">
        <div>
          <h2>Teacher Question Bank</h2>
          <p>
            Add custom questions with options and explanations. Questions added
            here are automatically included in student quizzes and Learn More!
          </p>
        </div>
      </div>

      <form
        className="classroom-form"
        style={{ maxWidth: "100%", marginBottom: "30px" }}
        onSubmit={handleAddQuestion}
      >
        <h2>
          <Plus size={20} /> Add Question to Bank
        </h2>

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

        <label>Question Prompt</label>
        <textarea
          placeholder="Enter your question..."
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          required
        />

        <div className="form-grid-two">
          {options.map((opt, idx) => (
            <div key={idx}>
              <label>Option {String.fromCharCode(65 + idx)}</label>
              <input
                type="text"
                placeholder={`Enter option ${String.fromCharCode(65 + idx)}`}
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                required
              />
            </div>
          ))}
        </div>

        <label>Correct Option</label>
        <select
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(Number(e.target.value))}
        >
          <option value={0}>Option A</option>
          <option value={1}>Option B</option>
          <option value={2}>Option C</option>
          <option value={3}>Option D</option>
        </select>

        <label>Explanation</label>
        <textarea
          placeholder="Explain why this answer is correct..."
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          required
        />

        <button type="submit" className="primary-btn">
          Save to Question Bank
        </button>
      </form>

      <div className="filter-bar">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        >
          <option value="All">All Subjects ({questions.length})</option>
          {SUBJECTS.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) =>
            setLevelFilter(e.target.value as "All" | QuizLevel)
          }
        >
          <option value="All">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className="learn-more-list">
        {filtered.map((q, index) => (
          <div className="review-card" key={q.id}>
            <div className="material-badges">
              <span className="course-category">
                <FileText size={12} /> {q.subject} • {q.level}
              </span>
              {q.isCustom && (
                <span className="material-type-pill">Custom</span>
              )}
            </div>

            <h3>
              {index + 1}. {q.question}
            </h3>

            <p>
              Correct Answer:{" "}
              <strong className="correct-answer">
                Option {String.fromCharCode(65 + q.correctAnswer)} (
                {q.options[q.correctAnswer]})
              </strong>
            </p>
            <p style={{ color: "#64748b" }}>Explanation: {q.explanation}</p>

            {q.isCustom && (
              <button
                type="button"
                className="remove-question-btn"
                style={{ marginTop: "10px" }}
                onClick={() => handleDelete(q.id)}
              >
                <Trash2 size={14} /> Delete Question
              </button>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default TeacherQuestions;
