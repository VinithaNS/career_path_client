import { useState } from "react";

import { LogIn, GraduationCap } from "lucide-react";

import { useNavigate, useLocation, Link } from "react-router-dom";

import { useAuth } from "../../pages/context/AuthContext";
import { getDashboardPathForRole } from "../../utils/roleRedirect";

import "./Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState(
    () => location.state?.registeredEmail || ""
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const successMessage = location.state?.message || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      const response = await login(email, password);

      if (response?.success) {
        const userRole = response?.data?.user?.role || response?.user?.role;
        const fromLocation = location.state?.from;
        const returnPath =
          fromLocation?.pathname &&
          !["/login", "/register"].includes(fromLocation.pathname)
            ? `${fromLocation.pathname}${fromLocation.search || ""}`
            : null;

        navigate(returnPath || getDashboardPathForRole(userRole), {
          replace: true
        });
      } else {
        setError(response?.message || "Login failed.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-icon">
          <GraduationCap size={30} />
        </div>
        <h1>Welcome back</h1>
        <p>Log in to continue your journey.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {successMessage && (
            <p
              style={{
                color: "#047857",
                backgroundColor: "#ecfdf5",
                padding: "0.65rem 0.9rem",
                borderRadius: "0.65rem",
                fontSize: "0.9rem",
                margin: 0
              }}
            >
              {successMessage}
            </p>
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            <LogIn size={18} />
            <span>{loading ? "Logging in..." : "Log In"}</span>
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
