import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { getPlatformSettings } from "../utils/platformData";

const Footer = () => {
  const { user } = useAuth();
  const settings = getPlatformSettings();
  const classroomPath =
    user?.role === "student" ? "/join-classroom" : "/classroom";

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="logo footer-logo">
            <GraduationCap size={36} />
            <span>
              {settings.platformName === "QuizPlatform" ? (
                <>
                  Quiz<span className="logo-highlight">Platform</span>
                </>
              ) : (
                settings.platformName
              )}
            </span>
          </Link>

          <p className="footer-tagline">Quiz. Learn. Grow.</p>
          <p className="footer-description">
            Empowering students to learn better, practice smarter and achieve
            more with ease.
          </p>
        </div>

        <div className="footer-links">
          <h3>Platform</h3>
          <Link to="/">Home</Link>
          <Link to="/quizzes">Learn More</Link>
          <Link to="/materials">Materials</Link>
          <Link to={classroomPath}>Classroom</Link>
        </div>

        <div className="footer-links">
          <h3>Resources</h3>
          {user && <Link to="/analytics">Analytics</Link>}
          <Link to="/help">Help Center</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 ShadjohnQuizPlatform. All rights reserved.</p>
        <p>Designed for better learning.</p>
      </div>
    </footer>
  );
};

export default Footer;
