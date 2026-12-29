import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap, User, Mail, Lock } from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getDashboardPathForRole } from "../components/ProtectedRoute";
import { getPlatformSettings } from "../utils/platformData";
import type { userRole } from "../types/user";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const settings = getPlatformSettings();

  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const roleParam = searchParams.get("role");

  const initialRole: userRole =
    roleParam === "teacher"
      ? "teacher"
      : roleParam === "admin"
        ? "admin"
        : "student";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<userRole>(initialRole);
  const [error, setError] = useState("");

  const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!settings.allowRegistration) {
      setError("New user registration is currently disabled by the administrator.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = signup(name, email, role);
    if (!result.ok) {
      setError(result.error ?? "Unable to create account.");
      return;
    }

    if (redirectTo && redirectTo.startsWith("/")) {
      navigate(redirectTo);
      return;
    }

    navigate(getDashboardPathForRole(role));
  };

  return (
    <section className="auth-section">

      <div className="auth-card">

        <div className="auth-logo">
          <GraduationCap size={42} />
          <h2>Create Your Account</h2>
          <p>Join {settings.platformName} and start learning smarter with fun.</p>
        </div>

        <form onSubmit={handleSignup}>

          <label>Full Name</label>
          <div className="auth-input">
            <User size={19} />
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <label>Confirm Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <label>Register As</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as userRole)}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Administrator</option>
          </select>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="auth-submit">
            Create Account
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>

    </section>
  );
};

export default Signup;
