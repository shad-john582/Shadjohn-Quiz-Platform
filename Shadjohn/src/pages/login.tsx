import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap, Lock, Mail } from "lucide-react";

import { useAuth } from "../context/Authcontext";
import { getDashboardPathForRole } from "../components/ProtectedRoute";
import type { userRole } from "../types/user";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const redirectTo = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<userRole>("student");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    const result = login(email, role);
    if (!result.ok) {
      setError(result.error ?? "Unable to sign in.");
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
          <h2>Welcome Back!</h2>
          <p>
            {redirectTo
              ? "Please login to access that section."
              : "Login to continue your learning journey."}
          </p>
        </div>

        <form onSubmit={handleLogin}>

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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <label>Login As</label>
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
            Login to Account
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/signup"> Create Account</Link>
        </p>

      </div>

    </section>
  );
};

export default Login;
