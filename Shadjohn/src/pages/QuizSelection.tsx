
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BookOpen, ArrowRight } from "lucide-react";

const subjects = [
  "Mathematics",
  "English Language",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
];

const QuizSelection = () => {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get("subject") || "";
  const [selectedSubject, setSelectedSubject] = useState(
    subjects.includes(initialSubject) ? initialSubject : ""
  );
  const [selectedLevel, setSelectedLevel] = useState("");

  const navigate = useNavigate();

  const handleStartQuiz = () => {
    if (!selectedSubject || !selectedLevel) {
      alert("Please select a subject and learning level.");
      return;
    }

    navigate(
      `/take-quiz?subject=${encodeURIComponent(selectedSubject)}&level=${selectedLevel}`
    );
  };

  return (
    <div className="quiz-selection-page">
      <div className="quiz-selection-header">
        <h1>Start Your Learning Process With Fun!</h1>
        <p>Select your preferred subject and learning level.</p>
      </div>

      <div className="selection-section">
        <h2>
          <BookOpen size={22} />
          Choose a Subject
        </h2>

        <div className="subject-grid">
          {subjects.map((subject) => (
            <button
              key={subject}
              className={`subject-card ${
                selectedSubject === subject ? "selected" : ""
              }`}
              onClick={() => setSelectedSubject(subject)}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      <div className="selection-section">
        <h2>Choose Your Learning Level</h2>

        <div className="level-options">
          <button
            className={`level-card ${
              selectedLevel === "beginner" ? "selected" : ""
            }`}
            onClick={() => setSelectedLevel("beginner")}
          >
            <h3>Beginner</h3>
            <p>Build your knowledge with basic questions.</p>
          </button>

          <button
            className={`level-card ${
              selectedLevel === "advanced" ? "selected" : ""
            }`}
            onClick={() => setSelectedLevel("advanced")}
          >
            <h3>Advanced</h3>
            <p>Challenge yourself with more difficult questions.</p>
          </button>
        </div>
      </div>

      <button
        className="start-quiz-btn"
        onClick={handleStartQuiz}
      >
        Start Quiz
        <ArrowRight size={18} />
      </button>
    </div>
  );
};

export default QuizSelection;