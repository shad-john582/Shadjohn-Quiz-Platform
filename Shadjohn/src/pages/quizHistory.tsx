import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

import {
  getQuizHistory,
  type QuizAttempt,
} from "../utils/quizHistory";

const QuizHistory = () => {
  const [history] = useState<QuizAttempt[]>(getQuizHistory);
  const [filter, setFilter] = useState<"all" | "failed" | "passed">("all");
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(
    null
  );
  const [showAllQuestionsMap, setShowAllQuestionsMap] = useState<
    Record<string, boolean>
  >({});

  const navigate = useNavigate();

  const totalQuizzes = history.length;
  const passedQuizzes = history.filter((attempt) => attempt.passed).length;
  const failedQuizzes = totalQuizzes - passedQuizzes;

  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          history.reduce((total, attempt) => total + attempt.percentage, 0) /
            totalQuizzes
        )
      : 0;

  const filteredHistory = history.filter((attempt) => {
    if (filter === "failed") return !attempt.passed;
    if (filter === "passed") return attempt.passed;
    return true;
  });

  const toggleRevealAttempt = (attemptId: string) => {
    setExpandedAttemptId((prev) => (prev === attemptId ? null : attemptId));
  };

  const handleLearnMore = (subject: string, questionText: string) => {
    navigate(
      `/learn-more-topic?subject=${encodeURIComponent(subject)}&question=${encodeURIComponent(questionText)}`
    );
  };

  return (
    <div className="history-page">
      <div className="history-header">
        <h1>My Quiz History</h1>
        <p>
          Review your completed and failed quiz sessions, reveal answers for
          questions you missed, and explore Learn More topics.
        </p>
      </div>

      <div className="history-stats">
        <div className="history-stat-card">
          <BookOpen />
          <h2>{totalQuizzes}</h2>
          <p>Total Quizzes</p>
        </div>

        <div className="history-stat-card">
          <CheckCircle />
          <h2>{passedQuizzes}</h2>
          <p>Quizzes Passed</p>
        </div>

        <div className="history-stat-card">
          <XCircle />
          <h2>{failedQuizzes}</h2>
          <p>Quizzes Failed</p>
        </div>

        <div className="history-stat-card">
          <h2>{averageScore}%</h2>
          <p>Average Score</p>
        </div>
      </div>

      <div className="history-list">
        <div className="history-list-header">
          <h2>Previous Attempts</h2>

          <div className="history-filter-tabs">
            <button
              type="button"
              className={filter === "all" ? "primary-btn" : "secondary-action-btn"}
              onClick={() => setFilter("all")}
            >
              All ({totalQuizzes})
            </button>
            <button
              type="button"
              className={filter === "failed" ? "primary-btn" : "secondary-action-btn"}
              onClick={() => setFilter("failed")}
            >
              Failed ({failedQuizzes})
            </button>
            <button
              type="button"
              className={filter === "passed" ? "primary-btn" : "secondary-action-btn"}
              onClick={() => setFilter("passed")}
            >
              Passed ({passedQuizzes})
            </button>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="empty-history">
            <BookOpen size={45} />
            <h3>
              {history.length === 0
                ? "No quiz attempts yet"
                : `No ${filter} quiz attempts`}
            </h3>
            <p>Your completed quizzes will appear here.</p>

            <button onClick={() => navigate("/quiz-selection")}>
              Take a Quiz
            </button>
          </div>
        ) : (
          filteredHistory.map((attempt) => {
            const isExpanded = expandedAttemptId === attempt.id;
            const failedQuestions = attempt.questions
              .map((question, index) => ({
                question,
                index,
                selectedAnswer: attempt.answers[index],
                isCorrect: attempt.answers[index] === question.correctAnswer,
              }))
              .filter((item) => !item.isCorrect);

            const showAll =
              Boolean(showAllQuestionsMap[attempt.id]) ||
              failedQuestions.length === 0;

            const questionsToDisplay = showAll
              ? attempt.questions.map((question, index) => ({
                  question,
                  index,
                  selectedAnswer: attempt.answers[index],
                  isCorrect: attempt.answers[index] === question.correctAnswer,
                }))
              : failedQuestions;

            return (
              <div className="history-attempt-block" key={attempt.id}>
                <div className="history-card">
                  <div className="history-card-info">
                    <h3>{attempt.subject}</h3>
                    <p>Level: {attempt.level}</p>
                    <p>Date: {new Date(attempt.date).toLocaleDateString()}</p>
                  </div>

                  <div className="history-card-score">
                    <h3>{attempt.percentage}%</h3>
                    <p>
                      {attempt.score}/{attempt.totalQuestions} correct
                    </p>
                  </div>

                  <div
                    className={`history-status ${
                      attempt.passed ? "passed" : "failed"
                    }`}
                  >
                    {attempt.passed ? "Passed" : "Failed"}
                  </div>

                  <button
                    type="button"
                    className="review-history-btn"
                    onClick={() => toggleRevealAttempt(attempt.id)}
                  >
                    {isExpanded ? (
                      <>
                        <EyeOff size={17} />
                        Hide Answers
                      </>
                    ) : (
                      <>
                        <Eye size={17} />
                        Reveal Answers
                      </>
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="history-reveal-panel">
                    <div className="history-reveal-toolbar">
                      <strong>
                        {failedQuestions.length > 0 && !showAll
                          ? `Questions You Answered & Failed (${failedQuestions.length})`
                          : `All Questions in This Session (${attempt.questions.length})`}
                      </strong>

                      {failedQuestions.length > 0 && (
                        <button
                          type="button"
                          className="secondary-action-btn"
                          onClick={() =>
                            setShowAllQuestionsMap((prev) => ({
                              ...prev,
                              [attempt.id]: !prev[attempt.id],
                            }))
                          }
                        >
                          {showAll
                            ? `Show Only Failed (${failedQuestions.length})`
                            : `Show All Questions (${attempt.questions.length})`}
                        </button>
                      )}
                    </div>

                    {questionsToDisplay.map((item) => (
                      <div className="review-card" key={item.index}>
                        <div className="quiz-card-top">
                          <h3>
                            Question {item.index + 1}: {item.question.question}
                          </h3>
                          <span
                            className={
                              item.isCorrect ? "correct-label" : "incorrect-label"
                            }
                            style={{ marginTop: 0 }}
                          >
                            {item.isCorrect ? "Correct" : "Failed"}
                          </span>
                        </div>

                        <p>
                          Your answer:{" "}
                          <strong>
                            {item.selectedAnswer !== undefined
                              ? item.question.options[item.selectedAnswer]
                              : "Not answered"}
                          </strong>
                        </p>

                        <p>
                          Revealed Correct Answer:{" "}
                          <strong className="correct-answer">
                            Option{" "}
                            {String.fromCharCode(65 + item.question.correctAnswer)}{" "}
                            — {item.question.options[item.question.correctAnswer]}
                          </strong>
                        </p>

                        <div className="explanation">
                          <strong>Explanation:</strong>
                          <p>{item.question.explanation}</p>
                        </div>

                        <div style={{ marginTop: "14px" }}>
                          <button
                            type="button"
                            className="secondary-action-btn"
                            onClick={() =>
                              handleLearnMore(
                                attempt.subject,
                                item.question.question
                              )
                            }
                          >
                            <Sparkles size={15} /> Learn More
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default QuizHistory;
