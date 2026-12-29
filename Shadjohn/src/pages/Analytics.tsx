import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3, Award, Target, TrendingUp } from "lucide-react";

import { getQuizHistory } from "../utils/quizHistory";
import {
  getCompletedMaterialIds,
  getLearningMaterials,
} from "../utils/platformData";

const Analytics = () => {
  const navigate = useNavigate();
  const history = getQuizHistory();
  const materials = getLearningMaterials();
  const completedMaterials = getCompletedMaterialIds();

  const totalAttempts = history.length;
  const passedAttempts = history.filter((a) => a.passed).length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          history.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts
        )
      : 0;
  const bestScore =
    totalAttempts > 0 ? Math.max(...history.map((a) => a.percentage)) : 0;

  // Aggregate average score by subject
  const subjectMap = new Map<string, { sum: number; count: number }>();
  history.forEach((attempt) => {
    const existing = subjectMap.get(attempt.subject) ?? { sum: 0, count: 0 };
    subjectMap.set(attempt.subject, {
      sum: existing.sum + attempt.percentage,
      count: existing.count + 1,
    });
  });

  const subjectChartData = Array.from(subjectMap.entries()).map(
    ([subject, data]) => ({
      subject,
      average: Math.round(data.sum / data.count),
      attempts: data.count,
    })
  );

  const trendData = [...history]
    .slice(0, 10)
    .reverse()
    .map((attempt, index) => ({
      name: `#${index + 1} ${attempt.subject.slice(0, 6)}`,
      score: attempt.percentage,
    }));

  return (
    <div className="page-container">
      <div className="classrooms-header">
        <div>
          <h1 className="page-heading">Learning Performance Analytics</h1>
          <p className="page-description">
            Track your quiz progression, subject mastery, and study milestones.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate("/quiz-selection")}
        >
          Take a New Quiz
        </button>
      </div>

      <div className="history-stats">
        <div className="history-stat-card">
          <BarChart3 />
          <h2>{totalAttempts}</h2>
          <p>Quizzes Completed</p>
        </div>

        <div className="history-stat-card">
          <Target />
          <h2>{averageScore}%</h2>
          <p>Average Score</p>
        </div>

        <div className="history-stat-card">
          <Award />
          <h2>{bestScore}%</h2>
          <p>Best Score</p>
        </div>

        <div className="history-stat-card">
          <TrendingUp />
          <h2>
            {passedAttempts}/{totalAttempts || 0}
          </h2>
          <p>Passed • {completedMaterials.length}/{materials.length} Guides Read</p>
        </div>
      </div>

      {totalAttempts === 0 ? (
        <div className="empty-classrooms">
          <BarChart3 size={44} />
          <h2>No Quiz Data Yet</h2>
          <p>
            Complete at least one quiz to unlock subject charts and score trend
            analytics.
          </p>
        </div>
      ) : (
        <div className="analytics-charts-grid">
          <div className="content-card">
            <h3 style={{ marginBottom: "16px", color: "#172554" }}>
              Score Trend (Recent Attempts)
            </h3>
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#2563eb"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="content-card">
            <h3 style={{ marginBottom: "16px", color: "#172554" }}>
              Average Score by Subject
            </h3>
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={subjectChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="subject" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
