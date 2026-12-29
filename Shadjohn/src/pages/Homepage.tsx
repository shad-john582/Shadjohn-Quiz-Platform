
import {
  ArrowRight,
  Play,
  UploadCloud,
  Target,
  BarChart3,
  Users,
  Brain,
  BookOpen,
  Trophy,
  Lightbulb,
  GraduationCap,
} from "lucide-react";

import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { getDashboardPathForRole } from "../components/ProtectedRoute";

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const wasClassroomClosed = searchParams.get("dismissed") === "1";
  const features = [
    {
      icon: <Target size={28} />,
      title: "Personalized Learning",
      description: "Choose your learning level and start practicing straight away.",
      color: "blue",
    },
    {
      icon: <BarChart3 size={28} />,
      title: "Track Your Progress",
      description: "Monitor your quiz scores and see how much you improve.",
      color: "purple",
    },
    {
      icon: <Users size={28} />,
      title: "Learn Together",
      description: "Join classrooms, participate in groups and compete.",
      color: "green",
    },
    {
      icon: <Brain size={28} />,
      title: "Understand Your Mistakes",
      description: "Review correct answers and get helpful explanations.",
      color: "orange",
    },
  ];

  const services = [
    {
      icon: <Play size={24} />,
      title: "Take Quizzes",
      description: "Test your knowledge across different subjects.",
      path: "/start-quiz",
    },
    user
      ? {
          icon: <BarChart3 size={24} />,
          title: "View Analytics",
          description: "Understand your performance and learning progress.",
          path: "/analytics",
        }
      : {
          icon: <UploadCloud size={24} />,
          title: "Study Materials",
          description: "Read guides or upload your own notes to generate quizzes.",
          path: "/materials",
        },
    {
      icon: <Users size={24} />,
      title: "Teacher Tools",
      description: "Create classrooms and manage your students.",
      path: "/classroom",
    },
    {
      icon: <BookOpen size={24} />,
      title: "Learn More",
      description: "Review questions and explore detailed explanations.",
      path: "/quizzes",
    },
  ];

  return (
    <main>
      {wasClassroomClosed && (
        <div className="wall-dismissed-notice" style={{ maxWidth: "1200px", margin: "16px auto 0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span>
            You have exited the classroom session (the classroom was closed by the teacher).
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {user && (
              <Link to={getDashboardPathForRole(user.role)} className="primary-btn">
                Go to Dashboard
              </Link>
            )}
            <button
              type="button"
              className="secondary-action-btn"
              onClick={() => setSearchParams({})}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-container">

          <div className="hero-content">
            <span className="hero-label">
              YOUR LEARNING JOURNEY STARTS HERE
            </span>

            <h1>
              Learn. <span>Quiz.</span> Improve.
            </h1>

            <p>
              An interactive learning platform designed to test
              your knowledge, track your progress and help you
              become better every day.
            </p>

            <div className="hero-buttons">
              <Link to="/start-quiz" className="primary-btn">
                <Play size={19} />
                Start a Quiz
              </Link>

              <Link to="/materials" className="secondary-btn">
                <UploadCloud size={20} />
                Upload Materials
              </Link>
            </div>

            <div className="hero-note">
              <Trophy size={18} />
              Learn at your own pace. Improve with every attempt.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle"></div>

            <div className="floating-card card-one">
              <Target size={24} />
              <div>
                <strong>Keep Going</strong>
                <span>Every quiz counts</span>
              </div>
            </div>

            <div className="student-illustration">
              <GraduationCap size={110} strokeWidth={1.4} />
              <div className="student-screen">
                <BookOpen size={55} />
                <span>Learn Something New</span>
              </div>
            </div>

            <div className="floating-card card-two">
              <Trophy size={25} />
              <div>
                <strong>Great Progress!</strong>
                <span>You're Fantastic</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* THEFEATURES SECTION */}
      <section className="features-section">
        <div className="features-grid">

          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <div className={`feature-icon ${feature.color}`}>
                {feature.icon}
              </div>

              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* SERVICES WE OFFER ON THE PLATFORM */}
      <section className="services-section">
        <div className="section-heading">
          <span>EXPLORE THE PLATFORM</span>
          <h2>Everything You Need to Learn Better</h2>
          <p>
            From taking quizzes to understanding your performance,
            everything is available in one place.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <Link
              to={service.path}
              className="service-card"
              key={index}
            >
              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>
              <p>{service.description}</p>

              <span className="service-link">
                Explore <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* TEACHER/MODERATOR SECTION */}
      <section className="teacher-section">
        <div className="teacher-content">
          <span className="teacher-label">FOR EDUCATORS/MODERATORS</span>

          <h2>
            Bring Your Classroom to Life.
          </h2>

          <p>
            Create classrooms, organize students into groups,
            upload questions and monitor their performance
            from one convenient dashboard.
          </p>

          <Link to="/classroom" className="primary-btn">
            Explore Teacher Tools
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="teacher-visual">
          <Users size={100} strokeWidth={1.5} />
          <div className="teacher-stat">
            <Lightbulb size={25} />
            <span>Better Learning Together</span>
          </div>
        </div>
      </section>

      {/* SOME ACTION CALLS */}
      <section className="cta-section">
        <div>
          <h2>Ready to Start Your Learning Journey?</h2>
          <p>Choose your role and take the next step.</p>
        </div>

        <div className="cta-buttons">
          <Link to="/signup?role=student" className="primary-btn">
            <GraduationCap size={20} />
            I'm a Student
          </Link>

          <Link to="/signup?role=teacher" className="cta-teacher-btn">
            <Users size={20} />
            I'm a Teacher
          </Link>
        </div>
      </section>

    </main>
  );
};

export default HomePage;
