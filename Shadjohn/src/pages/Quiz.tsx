import { saveQuizAttempt } from "../utils/quizHistory";
import {
  getPlatformSettings,
  getQuestionsForQuiz,
} from "../utils/platformData";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
} from "lucide-react";

const Quiz = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const subject = searchParams.get("subject") || "Mathematics";
  const level = searchParams.get("level") || "beginner";

  const settings = useMemo(() => getPlatformSettings(), []);
  const questions = useMemo(
    () => getQuestionsForQuiz(subject, level),
    [subject, level]
  );

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(
    () => (settings.defaultQuizMinutes || 10) * 60
  );
  const hasSubmittedRef = useRef(false);

  const submitQuiz = useCallback(() => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const score = questions.filter(
      (question, index) => answers[index] === question.correctAnswer
    ).length;

    const percentage =
      questions.length > 0
        ? Math.round((score / questions.length) * 100)
        : 0;

    const attempt = {
      id:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : Date.now().toString(),
      subject,
      level,
      score,
      totalQuestions: questions.length,
      percentage,
      passed: percentage >= settings.passThreshold,
      date: new Date().toISOString(),
      questions,
      answers,
    };

    saveQuizAttempt(attempt);

    navigate("/quiz-results", {
      state: attempt,
    });
  }, [navigate, subject, level, answers, questions, settings.passThreshold]);

  // Countdown timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((previousTime) =>
        previousTime > 0 ? previousTime - 1 : 0
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Automatically submit when time runs out
  useEffect(() => {
    if (timeLeft === 0) {
      submitQuiz();
    }
  }, [timeLeft, submitQuiz]);

  const handleAnswerSelect = (optionIndex: number) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestion]: optionIndex,
    }));
  };

  const toggleFlag = () => {
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion]: !prev[currentQuestion],
    }));
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="quiz-page">
      <div className="quiz-header">
        <div>
          <h1>{subject} Quiz</h1>
          <p>
            Learning level: {level} • Pass score: {settings.passThreshold}%
          </p>
        </div>

        <div className="quiz-timer">
          <Clock size={20} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="quiz-progress">
        <div
          className="quiz-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="quiz-step-pills">
        {questions.map((_, idx) => {
          const isAnswered = answers[idx] !== undefined;
          const isFlagged = Boolean(flagged[idx]);
          return (
            <button
              type="button"
              key={idx}
              onClick={() => setCurrentQuestion(idx)}
              className={`quiz-step-pill ${
                currentQuestion === idx ? "current" : ""
              } ${isAnswered ? "answered" : ""} ${isFlagged ? "flagged" : ""}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="quiz-question-card">
        <div className="quiz-card-top">
          <div className="question-number">
            Question {currentQuestion + 1} of {questions.length}
          </div>

          <button
            type="button"
            className={`flag-question-btn ${flagged[currentQuestion] ? "active" : ""}`}
            onClick={toggleFlag}
          >
            <Flag size={15} />
            {flagged[currentQuestion] ? "Flagged" : "Flag for Review"}
          </button>
        </div>

        <h2>{question.question}</h2>

        <div className="answer-options">
          {question.options.map((option, index) => (
            <button
              key={`${question.id}-${index}`}
              className={`answer-option ${
                answers[currentQuestion] === index ? "selected" : ""
              }`}
              onClick={() => handleAnswerSelect(index)}
            >
              <span className="option-letter">
                {String.fromCharCode(65 + index)}
              </span>

              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="quiz-navigation">
        <button
          className="quiz-nav-btn previous-btn"
          onClick={() =>
            setCurrentQuestion((previous) => previous - 1)
          }
          disabled={currentQuestion === 0}
        >
          <ChevronLeft size={18} />
          Previous
        </button>

        {currentQuestion < questions.length - 1 ? (
          <button
            className="quiz-nav-btn next-btn"
            onClick={() =>
              setCurrentQuestion((previous) => previous + 1)
            }
          >
            Next
            <ChevronRight size={18} />
          </button>
        ) : (
          <button
            className="quiz-nav-btn submit-btn"
            onClick={submitQuiz}
          >
            Submit Quiz
            <Send size={18} />
          </button>
        )}
      </div>

      <div className="quiz-answer-summary">
        Answered: {Object.keys(answers).length} / {questions.length}
      </div>
    </div>
  );
};

export default Quiz;
