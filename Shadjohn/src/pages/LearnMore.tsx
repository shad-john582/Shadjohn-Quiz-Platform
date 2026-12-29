import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BookOpen, Eye, EyeOff, Lock, Play } from "lucide-react";

import { useAuth } from "../context/Authcontext";
import {
  SUBJECTS,
  getQuestionBank,
  type QuizLevel,
} from "../utils/platformData";

const LearnMore = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canRevealAnswers =
    user?.role === "teacher" || user?.role === "admin";

  const initialSubject = searchParams.get("subject") || "All";
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [selectedLevel, setSelectedLevel] = useState<"All" | QuizLevel>("All");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const allQuestions = getQuestionBank();
  const filteredQuestions = allQuestions.filter((q) => {
    const matchSubject =
      selectedSubject === "All" || q.subject === selectedSubject;
    const matchLevel = selectedLevel === "All" || q.level === selectedLevel;
    return matchSubject && matchLevel;
  });

  const toggleReveal = (id: string) => {
    if (!canRevealAnswers) return;
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="page-container">
      <div className="classrooms-header">
        <div>
          <h1 className="page-heading">
            {canRevealAnswers
              ? "Question Explorer & Answer Key"
              : "Study Topics & Practice Preview"}
          </h1>
          <p className="page-description">
            {canRevealAnswers
              ? "Review questions, options, correct answers, and explanations across subjects."
              : "Browse practice questions by subject and level. Complete a quiz and visit Quiz History to reveal answers for questions you missed."}
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() =>
            navigate(
              selectedSubject !== "All"
                ? `/quiz-selection?subject=${encodeURIComponent(selectedSubject)}`
                : "/quiz-selection"
            )
          }
        >
          <Play size={17} /> Practice in Quiz Mode
        </button>
      </div>

      <div className="filter-bar">
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
        >
          <option value="All">All Subjects</option>
          {SUBJECTS.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>

        <select
          value={selectedLevel}
          onChange={(e) =>
            setSelectedLevel(e.target.value as "All" | QuizLevel)
          }
        >
          <option value="All">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className="learn-more-list">
        {filteredQuestions.map((question, index) => {
          const isOpen = canRevealAnswers && Boolean(revealedIds[question.id]);
          return (
            <div className="review-card" key={question.id}>
              <div className="material-badges">
                <span className="course-category">
                  <BookOpen size={12} /> {question.subject} • {question.level}
                </span>
              </div>

              <h3>
                {index + 1}. {question.question}
              </h3>

              <ul className="learn-options-preview">
                {question.options.map((opt, optIdx) => (
                  <li
                    key={optIdx}
                    className={
                      isOpen && optIdx === question.correctAnswer
                        ? "correct-option-item"
                        : ""
                    }
                  >
                    <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
                  </li>
                ))}
              </ul>

              {canRevealAnswers ? (
                <>
                  <button
                    type="button"
                    className="results-btn secondary"
                    onClick={() => toggleReveal(question.id)}
                  >
                    {isOpen ? (
                      <>
                        <EyeOff size={16} /> Hide Answer & Explanation
                      </>
                    ) : (
                      <>
                        <Eye size={16} /> Reveal Answer & Explanation
                      </>
                    )}
                  </button>

                  {isOpen && (
                    <div className="explanation" style={{ marginTop: "14px" }}>
                      <strong>
                        Correct Answer: Option{" "}
                        {String.fromCharCode(65 + question.correctAnswer)} (
                        {question.options[question.correctAnswer]})
                      </strong>
                      <p>{question.explanation}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="student-answer-lock-note">
                  <Lock size={14} /> Answers are only revealed to teachers, or in
                  your Quiz History after completing a quiz.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LearnMore;
