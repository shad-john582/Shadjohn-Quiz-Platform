import { Suspense, lazy, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import { AuthProvider } from "./context/Authcontext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/Homepage";

const PlaceholderPage = lazy(() => import("./pages/PlaceholderPage"));
const InfoPage = lazy(() => import("./pages/InfoPage"));
const Login = lazy(() => import("./pages/login"));
const Signup = lazy(() => import("./pages/signup"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const TeacherDashboard = lazy(() => import("./pages/TeacherDashboard"));
const QuizSelection = lazy(() => import("./pages/QuizSelection"));
const Quiz = lazy(() => import("./pages/Quiz"));
const QuizResults = lazy(() => import("./pages/quizResults"));
const QuizHistory = lazy(() => import("./pages/quizHistory"));
const ClassroomQuizHistory = lazy(() => import("./pages/ClassroomQuizHistory"));
const Classrooms = lazy(() => import("./pages/classroom"));
const ClassroomDetails = lazy(() => import("./pages/classroomDetails"));
const ClassroomCompetition = lazy(() => import("./pages/classroomCompetition"));
const JoinClassroom = lazy(() => import("./pages/JoinClassroom"));
const ClassroomWall = lazy(() => import("./pages/ClassroomWall"));
const Materials = lazy(() => import("./pages/Materials"));
const LearnMore = lazy(() => import("./pages/LearnMore"));
const Analytics = lazy(() => import("./pages/Analytics"));
const StudentProfile = lazy(() => import("./pages/StudentProfile"));
const TeacherQuestions = lazy(() => import("./pages/TeacherQuestions"));
const TeacherResults = lazy(() => import("./pages/TeacherResults"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

const RouteLoadingFallback = () => (
  <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4">
    <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
      <p className="text-xs font-semibold uppercase tracking-wider">
        Loading workspace...
      </p>
    </div>
  </div>
);

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);
  return null;
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
              <Navbar />

              <div className="flex-1">
                <Suspense fallback={<RouteLoadingFallback />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<InfoPage />} />
                    <Route path="/help" element={<InfoPage />} />
                    <Route path="/contact" element={<InfoPage />} />
                    <Route path="/privacy" element={<InfoPage />} />
                    <Route path="/terms" element={<InfoPage />} />

                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route
                      path="/start-quiz"
                      element={<Navigate to="/quiz-selection" replace />}
                    />

                    {/* Shared / Learning Enhancement Routes */}
                    <Route
                      path="/quizzes"
                      element={
                        <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                          <LearnMore />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/learn-more"
                      element={
                        <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                          <LearnMore />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/materials"
                      element={
                        <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                          <Materials />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/analytics"
                      element={
                        <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                          <Analytics />
                        </ProtectedRoute>
                      }
                    />

                    {/* Student Routes */}
                    <Route
                      path="/quiz-selection"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <QuizSelection />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/student-dashboard"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <StudentDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/take-quiz"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <Quiz />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/quiz-results"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <QuizResults />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/quiz-history"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <QuizHistory />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/classroom-history"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <ClassroomQuizHistory />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/join-classroom"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <JoinClassroom />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute allowedRole="student">
                          <StudentProfile />
                        </ProtectedRoute>
                      }
                    />

                    {/* Shared Live Classroom Wall */}
                    <Route
                      path="/classroom-wall/:id"
                      element={
                        <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                          <ClassroomWall />
                        </ProtectedRoute>
                      }
                    />

                    {/* Teacher Routes */}
                    <Route
                      path="/teacher-dashboard"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <TeacherDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/classroom"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <Classrooms />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/classroom/:id"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <ClassroomDetails />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/classroom/:id/competition"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <ClassroomCompetition />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/teacher-questions"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <TeacherQuestions />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/teacher-results"
                      element={
                        <ProtectedRoute allowedRole={["teacher", "admin"]}>
                          <TeacherResults />
                        </ProtectedRoute>
                      }
                    />

                    {/* Admin Routes */}
                    <Route
                      path="/admin-dashboard"
                      element={
                        <ProtectedRoute allowedRole="admin">
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<PlaceholderPage />} />
                  </Routes>
                </Suspense>
              </div>

              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
