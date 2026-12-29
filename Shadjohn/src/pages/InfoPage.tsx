import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Mail,
  Shield,
  FileText,
  CheckCircle2,
} from "lucide-react";

const InfoPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const path = location.pathname;

  if (path === "/about") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleGoBack}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <BookOpen size={13} /> About Shadjohn
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            Learn smarter. Play better. Grow every day.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Shadjohn Quiz Platform is an interactive educational technology
            application designed to help learners practise core academic
            subjects, understand their mistakes with clear explanations, and
            track meaningful progress over time.
          </p>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            For educators, Shadjohn provides classroom management with flexible
            Group A and Group B organization, custom question authoring,
            assignments, and optional group competition sessions.
          </p>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Current Prototype Scope
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              This version operates as a front-end application using your
              browser&apos;s local storage for user profiles, quiz history,
              achievements, classrooms, and custom questions.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/signup"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Get Started
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Explore Homepage
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (path === "/help") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleGoBack}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            <HelpCircle size={13} /> Help Center
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            Getting Started with Shadjohn
          </h1>

          <div className="mt-6 space-y-4">
            {[
              {
                title: "Taking a Quiz (Students)",
                body: "Sign in as a Student, open Take a Quiz, choose a subject and Beginner or Advanced level, review the briefing modal, and begin. Your answers, score, and explanations are saved to Quiz History.",
              },
              {
                title: "Creating Classrooms & Groups (Teachers)",
                body: "Sign in as a Teacher, create a classroom, and share the invite code or enroll students directly. Assign learners to Group A or Group B for classroom organization or optional group competitions.",
              },
              {
                title: "Uploading Study Materials",
                body: "On the Materials page, students can select a local .txt/.md file or paste reading notes to generate practice fill-in-the-blank questions directly in the browser.",
              },
            ].map((guide) => (
              <div
                key={guide.title}
                className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
              >
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <CheckCircle2 size={17} className="text-emerald-600" />
                  {guide.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {guide.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (path === "/contact") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleGoBack}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Mail size={13} /> Contact & Feedback
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            Reach the Shadjohn Team
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Shadjohn Quiz Platform is currently running in front-end prototype
            mode without a live mail server. For feedback during evaluation or
            classroom testing, please use the Help Center or administrator
            workspace.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/help"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Visit Help Center
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isPrivacy = path === "/privacy";
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={handleGoBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          {isPrivacy ? <Shield size={13} /> : <FileText size={13} />}
          {isPrivacy ? "Privacy Notice" : "Terms of Use"}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
          {isPrivacy
            ? "Local Storage & Prototype Privacy Notice"
            : "Shadjohn Prototype Terms of Use"}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {isPrivacy
            ? "Shadjohn Quiz Platform currently stores your session profile, quiz attempts, achievements, classrooms, and study materials strictly in your browser's localStorage and sessionStorage. No personal data is transmitted to external servers in this prototype stage. Avoid entering sensitive passwords or confidential personal information."
            : "Shadjohn Quiz Platform is provided as an educational technology prototype for study practice, classroom organization, and assessment workflows. Users should treat local browser storage as temporary prototype persistence rather than a permanent or encrypted cloud archive."}
        </p>
      </div>
    </main>
  );
};

export default InfoPage;
