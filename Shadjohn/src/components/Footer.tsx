import { ArrowUp, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { getPlatformSettings } from "../utils/platformData";
import { getDashboardPathForRole } from "./ProtectedRoute";

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  const { user } = useAuth();
  const settings = getPlatformSettings();
  const brandName = settings.platformName || "Shadjohn";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-xl font-extrabold text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <GraduationCap size={20} />
              </span>
              <span>
                {brandName}{" "}
                <span className="font-semibold text-blue-400">Quiz</span>
              </span>
            </Link>

            <p className="mt-3 text-sm font-semibold text-blue-400">
              Learn smarter. Play better. Grow every day.
            </p>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-400">
              An interactive educational technology platform built to make
              practice, classroom organization, and progress tracking clear,
              motivating, and accessible.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/#features" className="transition-colors hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="transition-colors hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#subjects" className="transition-colors hover:text-white">
                  Explore Subjects
                </Link>
              </li>
              <li>
                <Link
                  to={user ? "/quiz-selection" : "/signup?role=student"}
                  className="transition-colors hover:text-white"
                >
                  {user ? "Start a Quiz" : "Create Free Account"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Learning & Teaching
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to={user ? getDashboardPathForRole(user.role) : "/login"}
                  className="transition-colors hover:text-white"
                >
                  {user ? "My Dashboard" : "Log In"}
                </Link>
              </li>
              <li>
                <Link to="/materials" className="transition-colors hover:text-white">
                  Learning Materials
                </Link>
              </li>
              <li>
                <Link to="/classroom" className="transition-colors hover:text-white">
                  Teacher Classrooms
                </Link>
              </li>
              <li>
                <Link to="/teacher-questions" className="transition-colors hover:text-white">
                  Question Management
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Support & Info
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/help" className="transition-colors hover:text-white">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition-colors hover:text-white">
                  Privacy Notice
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-white">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-7 text-xs text-slate-400 sm:flex-row">
          <p>© {CURRENT_YEAR} {brandName} Quiz Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Front-end interactive prototype</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-800"
            >
              <ArrowUp size={13} />
              Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
