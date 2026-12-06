import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import AppIcon from "../components/AppIcon";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password
      });

      localStorage.setItem(
        "adminToken",
        response.data.token
      );

      localStorage.setItem(
        "admin",
        JSON.stringify(response.data.admin)
      );

      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        <div className="login-intro">
          <div className="login-brand">
            <img className="login-logo" src="/nutrition_logo.jpeg" width="56" height="56" alt="" />
            <span>Nutrition Automation</span>
          </div>
          <p className="login-intro-name">Holistic Healthnook</p>
          <p>Manage patients, nutrition plans, and reminders in one workspace.</p>
          <a className="login-back" href="/"><AppIcon name="back" /> Back to website</a>
        </div>
        <section className="login-card" aria-labelledby="login-title">
          <div className="login-header">
            <h1 id="login-title">Sign in</h1>
            <p>Enter your admin credentials to access the portal.</p>
          </div>
          <form onSubmit={handleSubmit} aria-busy={loading}>
            <div className="form-group">
              <label htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                placeholder="admin@nutrition.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-visibility-button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  <AppIcon name={showPassword ? "eyeOff" : "eye"} />
                </button>
              </div>
            </div>
            {error && <div className="login-error" role="alert">{error}</div>}
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <AppIcon name="arrow" />}
            </button>
          </form>
          <p className="login-footer">For authorized healthcare staff.</p>
        </section>
      </div>
    </main>
  );
}

export default Login;
