import { useLocation, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  ArrowLeft,
  RotateCcw,
  Trophy,
  Eye,
} from "lucide-react";
import { useAuth } from "../context/Authcontext";
import { getPlatformSettings } from "../utils/platformData";

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizResultData {
  subject: string;
  level: string;
  passed?: boolean;
  questions: Question[];
  answers: Record<number, number>;
}

const QuizResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const result = location.state as QuizResultData | null;
  const passThreshold = getPlatformSettings().passThreshold;

  if (!result || !result.questions || !result.answers) {
    return (
      <div className="results-page">
        <h2>No quiz results found.</h2>
        <p>Please take a quiz before viewing your results.</p>

        <button onClick={() => navigate("/quiz-selection")}>
          Start a Quiz
        </button>
      </div>
    );
  }

  const { subject, level, questions, answers } = result;

  const score = questions.filter(
    (question, index) => answers[index] === question.correctAnswer
  ).length;

  const percentage =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const passed =
    typeof result.passed === "boolean"
      ? result.passed
      : percentage >= passThreshold;

  return (
    <div className="results-page">
      <div className="results-header">
        <Trophy size={45} />

        <h1>Quiz Completed!</h1>

        <p>
          Here is your performance in {subject} ({level} level).
        </p>
      </div>

      <div className="results-summary">
        <div className="result-score">
          <h2>{percentage}%</h2>
          <p>Your Score</p>
        </div>

        <div className="result-details">
          <div>
            <h3>{score}/{questions.length}</h3>
            <p>Correct Answers</p>
          </div>

          <div>
            <h3>{questions.length - score}</h3>
            <p>Incorrect / Unanswered</p>
          </div>
        </div>
      </div>

      <div className={`result-status ${passed ? "passed" : "failed"}`}>
        {passed ? (
          <CheckCircle size={24} />
        ) : (
          <XCircle size={24} />
        )}

        <div>
          <h2>{passed ? "Congratulations! You Passed." : "You Did Not Pass."}</h2>
          <p>
            {passed
              ? "Well done! Visit Quiz History to review any missed questions."
              : "Don't give up. Visit Quiz History to reveal the correct answers for the questions you missed."}
          </p>
        </div>
      </div>

      <div className="answer-review">
        <h2>Your Question Summary</h2>

        {questions.map((question, index) => {
          const selectedAnswer = answers[index];
          const isCorrect = selectedAnswer === question.correctAnswer;

          return (
            <div className="review-card" key={index}>
              <h3>
                Question {index + 1}: {question.question}
              </h3>

              <p>
                Your answer:{" "}
                <strong>
                  {selectedAnswer !== undefined
                    ? question.options[selectedAnswer]
                    : "Not answered"}
                </strong>
              </p>

              {isTeacher && (
                <>
                  <p>
                    Correct answer:{" "}
                    <strong className="correct-answer">
                      {question.options[question.correctAnswer]}
                    </strong>
                  </p>

                  <div className="explanation">
                    <strong>Explanation:</strong>
                    <p>{question.explanation}</p>
                  </div>
                </>
              )}

              <div className={isCorrect ? "correct-label" : "incorrect-label"}>
                {isCorrect ? "Correct" : "Incorrect"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="results-actions">
        <button
          className="results-btn secondary"
          onClick={() => navigate("/student-dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <button
          className="results-btn secondary"
          onClick={() => navigate("/quiz-history")}
        >
          <Eye size={18} />
          Go to Quiz History to Reveal Answers
        </button>

        <button
          className="results-btn primary"
          onClick={() => navigate("/quiz-selection")}
        >
          <RotateCcw size={18} />
          Take Another Quiz
        </button>
      </div>
    </div>
  );
};

export default QuizResults;
