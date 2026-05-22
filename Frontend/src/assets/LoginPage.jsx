import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:5000/auth/google";
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      window.location.href = "/dashboard";
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
      background: "#f5f4f0",
    }}>

      {/* Left panel */}
      <div style={{
        flex: 1,
        background: "#0f1117",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "2.5rem",
      }}>
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z" fill="white" fillOpacity="0.9" />
            </svg>
          </div>
          <span style={{ color: "#fff", fontWeight: 500, fontSize: 15 }}>MindSpace</span>
        </div>

        {/* Hero text */}
        <div>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: "clamp(2rem, 4vw, 3rem)",
            fontWeight: 400,
            color: "#fff",
            lineHeight: 1.2,
            marginBottom: "1rem",
          }}>
            Your mental<br />health{" "}
            <em style={{ fontStyle: "italic", color: "#a78bfa" }}>matters</em>
          </h1>
          <p style={{ fontSize: 15, color: "#6b7280", lineHeight: 1.7, maxWidth: 300 }}>
            Assess, track, and improve your wellbeing with intelligent guidance tailored for you.
          </p>
        </div>

        {/* Testimonial */}
        <div style={{
          background: "#1a1d27",
          borderRadius: 12,
          padding: "1rem 1.25rem",
          border: "0.5px solid #2a2d3a",
        }}>
          <p style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.6, marginBottom: 10 }}>
            "This platform helped me understand my anxiety patterns and take the right steps forward."
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 500, color: "#fff", flexShrink: 0,
            }}>SR</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "#d1d5db" }}>dummy</div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>User since 2024</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        width: 380,
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "2.5rem",
        flexShrink: 0,
      }}>
        <div style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontSize: 22, fontWeight: 500, color: "#111", marginBottom: 6 }}>
            Welcome back
          </h2>
          <p style={{ fontSize: 14, color: "#6b7280" }}>Sign in to continue your journey</p>
        </div>

        {/* Google button */}
        <button
          onClick={handleGoogleLogin}
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: 10, width: "100%", padding: "10px 16px",
            border: "1px solid #e5e7eb", borderRadius: 8,
            background: "#fff", cursor: "pointer",
            fontSize: 14, fontWeight: 500, color: "#111",
            transition: "background 0.15s", fontFamily: "inherit",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
          onMouseLeave={e => e.currentTarget.style.background = "#fff"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "1.25rem 0" }}>
          <div style={{ flex: 1, height: 1, background: "#f3f4f6" }} />
          <span style={{ fontSize: 12, color: "#9ca3af" }}>or sign in with email</span>
          <div style={{ flex: 1, height: 1, background: "#f3f4f6" }} />
        </div>

        {/* Email field */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={{
              width: "100%", padding: "9px 12px",
              border: "1px solid #e5e7eb", borderRadius: 8,
              fontSize: 14, color: "#111", fontFamily: "inherit",
              outline: "none", boxSizing: "border-box",
            }}
            onFocus={e => e.target.style.borderColor = "#6C63FF"}
            onBlur={e => e.target.style.borderColor = "#e5e7eb"}
          />
        </div>

        {/* Password field */}
        <div style={{ marginBottom: "0.5rem" }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{
              width: "100%", padding: "9px 12px",
              border: "1px solid #e5e7eb", borderRadius: 8,
              fontSize: 14, color: "#111", fontFamily: "inherit",
              outline: "none", boxSizing: "border-box",
            }}
            onFocus={e => e.target.style.borderColor = "#6C63FF"}
            onBlur={e => e.target.style.borderColor = "#e5e7eb"}
          />
        </div>

        <div style={{ textAlign: "right", marginBottom: "1rem" }}>
          <span style={{ fontSize: 12, color: "#9ca3af", cursor: "pointer" }}>
            Forgot password?
          </span>
        </div>

        {/* Error message */}
        {error && (
          <p style={{ fontSize: 13, color: "#dc2626", marginBottom: "0.75rem", textAlign: "center" }}>
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          onClick={handleEmailLogin}
          disabled={loading}
          style={{
            width: "100%", padding: "10px",
            background: loading ? "#a78bfa" : "#6C63FF",
            color: "#fff", border: "none", borderRadius: 8,
            fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "inherit", transition: "background 0.15s",
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "#5a52e0"; }}
          onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "#6C63FF"; }}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </div>
    </div>
  );
}