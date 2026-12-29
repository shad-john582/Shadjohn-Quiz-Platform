import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/Authcontext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/Homepage";
import PlaceholderPage from "./pages/PlaceholderPage";
import Login from "./pages/login";
import Signup from "./pages/signup";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import QuizSelection from "./pages/QuizSelection";
import Quiz from "./pages/Quiz";
import QuizResults from "./pages/quizResults";
import QuizHistory from "./pages/quizHistory";
import ClassroomQuizHistory from "./pages/ClassroomQuizHistory";
import Classrooms from "./pages/classroom";
import ClassroomDetails from "./pages/classroomDetails";
import ClassroomCompetition from "./pages/classroomCompetition";
import JoinClassroom from "./pages/JoinClassroom";
import ClassroomWall from "./pages/ClassroomWall";
import Materials from "./pages/Materials";
import LearnMore from "./pages/LearnMore";
import Analytics from "./pages/Analytics";
import StudentProfile from "./pages/StudentProfile";
import TeacherQuestions from "./pages/TeacherQuestions";
import TeacherResults from "./pages/TeacherResults";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/start-quiz"
            element={<Navigate to="/quiz-selection" replace />}
          />

          {/* Shared / Learning Enhancement Routes (Login required) */}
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

          {/* Shared Live Classroom Wall (Teacher + Student + Admin) */}
          <Route
            path="/classroom-wall/:id"
            element={
              <ProtectedRoute allowedRole={["student", "teacher", "admin"]}>
                <ClassroomWall />
              </ProtectedRoute>
            }
          />

          {/* Teacher Routes (also accessible by Admin) */}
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

          {/* Admin Routes (Module 9) */}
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

        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
