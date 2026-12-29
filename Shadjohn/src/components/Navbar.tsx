import { useState } from "react";

import {
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";

import {
  GraduationCap,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getDashboardPathForRole } from "./ProtectedRoute";
import { getPlatformSettings } from "../utils/platformData";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const settings = getPlatformSettings();

  const classroomPath =
    user?.role === "student" ? "/join-classroom" : "/classroom";

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Learn More", path: "/quizzes" },
    { name: "Materials", path: "/materials" },
    { name: "Classroom", path: classroomPath },
    ...(user ? [{ name: "Analytics", path: "/analytics" }] : []),
  ];

  const dashboardPath = user ? getDashboardPathForRole(user.role) : "/";

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <>
      {settings.announcementBanner && (
        <div className="platform-announcement-bar">
          {settings.announcementBanner}
        </div>
      )}

      <header className="navbar">
        <div className="nav-container">
          <Link to="/" className="logo">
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

          <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  isActive ? "nav-link active-link" : "nav-link"
                }
              >
                {link.name}
              </NavLink>
            ))}

            {user && (
              <Link
                to={dashboardPath}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="navbar-user">
                  Hi, {user.name}
                </span>

                <button
                  className="login-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="login-btn">
                  Login
                </Link>

                <Link to="/signup" className="signup-btn">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </header>
    </>
  );
};

export default Navbar;
