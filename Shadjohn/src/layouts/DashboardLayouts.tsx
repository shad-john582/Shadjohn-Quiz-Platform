import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Users,
  FileText,
  LogOut,
  GraduationCap,
  Radio,
  UserCheck,
  ShieldCheck,
  UploadCloud,
  Trophy,
} from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getPlatformSettings } from "../utils/platformData";
import type { userRole } from "../types/user";

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
  role: userRole;
  subtitle?: string;
}

const DashboardLayout = ({
  children,
  title,
  role,
  subtitle,
}: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const brandName = getPlatformSettings().platformName || "Shadjohn";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const studentLinks = [
    { name: "Dashboard", path: "/student-dashboard", icon: <LayoutDashboard size={18} /> },
    { name: "Take a Quiz", path: "/quiz-selection", icon: <BookOpen size={18} /> },
    { name: "Classroom Wall", path: "/join-classroom", icon: <Radio size={18} /> },
    { name: "Classroom History", path: "/classroom-history", icon: <Trophy size={18} /> },
    { name: "Quiz History", path: "/quiz-history", icon: <FileText size={18} /> },
    { name: "Materials", path: "/materials", icon: <UploadCloud size={18} /> },
    { name: "Analytics", path: "/analytics", icon: <BarChart3 size={18} /> },
    { name: "My Profile", path: "/profile", icon: <UserCheck size={18} /> },
  ];

  const teacherLinks = [
    { name: "Dashboard", path: "/teacher-dashboard", icon: <LayoutDashboard size={18} /> },
    { name: "Classrooms", path: "/classroom", icon: <Users size={18} /> },
    { name: "Question Bank", path: "/teacher-questions", icon: <FileText size={18} /> },
    { name: "Materials", path: "/materials", icon: <UploadCloud size={18} /> },
    { name: "Assessments & Reports", path: "/teacher-results", icon: <BarChart3 size={18} /> },
  ];

  const adminLinks = [
    { name: "Admin Portal", path: "/admin-dashboard", icon: <ShieldCheck size={18} /> },
    { name: "Classrooms", path: "/classroom", icon: <Users size={18} /> },
    { name: "Question Bank", path: "/teacher-questions", icon: <FileText size={18} /> },
    { name: "Materials", path: "/materials", icon: <UploadCloud size={18} /> },
    { name: "Analytics", path: "/analytics", icon: <BarChart3 size={18} /> },
  ];

  const links =
    role === "admin"
      ? adminLinks
      : role === "teacher"
        ? teacherLinks
        : studentLinks;

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="logo dashboard-logo">
          <GraduationCap size={30} />
          <span>{brandName}</span>
        </Link>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user?.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user?.name}</strong>
            <span className="capitalize">{role}</span>
          </div>
        </div>

        <nav className="sidebar-links" aria-label="Workspace navigation">
          {links.map((link) => (
            <Link
              to={link.path}
              key={link.path}
              className={
                location.pathname === link.path
                  ? "sidebar-link selected"
                  : "sidebar-link"
              }
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
        </nav>

        <button type="button" className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h2>{title}</h2>
            <p>{subtitle ?? `Welcome back, ${user?.name}!`}</p>
          </div>

          <div className="header-avatar">
            {user?.name.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="dashboard-content">{children}</section>
      </main>
    </div>
  );
};

export default DashboardLayout;
