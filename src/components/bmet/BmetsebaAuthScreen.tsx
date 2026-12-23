"use client";

import { useState } from "react";

export interface BmetUser {
  id: string;
  email: string;
  name: string;
}

export function BmetsebaAuthScreen({
  onAuthenticated,
}: {
  onAuthenticated: (user: BmetUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/bmet/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.user) {
        setError(data.message || "Invalid email or password.");
        return;
      }
      onAuthenticated(data.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/bmet/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Failed to create account.");
        return;
      }
      setNotice(data.message || "Account created! Please sign in.");
      setMode("login");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bmet-auth-page">
      <style>{`
        .bmet-auth-page,
        .bmet-auth-page * {
          box-sizing: border-box;
        }
        .bmet-auth-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f3f4f6;
          padding: 24px 16px;
          font-family: 'Figtree', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #111827;
          margin: 0;
        }
        .bmet-auth-brand {
          font-size: 32px;
          font-weight: 700;
          letter-spacing: -0.025em;
          color: #0f172a;
          margin: 0 0 26px;
          text-align: center;
        }
        .bmet-auth-card {
          width: 100%;
          max-width: 448px;
          background: #ffffff;
          border-radius: 10px;
          padding: 32px 28px;
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04);
        }
        .bmet-auth-title {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
          text-align: center;
        }
        .bmet-auth-sub {
          margin: 6px 0 24px;
          font-size: 14px;
          color: #4b5563;
          text-align: center;
        }
        .bmet-auth-field {
          margin-bottom: 16px;
        }
        .bmet-auth-label {
          display: block;
          font-size: 14px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
        }
        .bmet-auth-input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          padding: 10px 12px;
          font-size: 14px;
          color: #111827;
          background: #ffffff;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .bmet-auth-input:focus {
          border-color: #1f2937;
          box-shadow: 0 0 0 2px rgba(31, 41, 55, 0.12);
        }
        .bmet-auth-remember {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #4b5563;
          cursor: pointer;
          margin-top: 2px;
          user-select: none;
        }
        .bmet-auth-remember input {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid #d1d5db;
          accent-color: #1f2937;
          cursor: pointer;
        }
        .bmet-auth-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 16px;
          margin-top: 20px;
          flex-wrap: wrap;
        }
        .bmet-auth-forgot {
          background: none;
          border: none;
          padding: 0;
          font-size: 14px;
          color: #4b5563;
          text-decoration: underline;
          cursor: pointer;
        }
        .bmet-auth-forgot:hover {
          color: #111827;
        }
        .bmet-auth-btn {
          background: #1f2937;
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 9px 18px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.15s;
        }
        .bmet-auth-btn:hover {
          background: #111827;
        }
        .bmet-auth-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .bmet-auth-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          border-radius: 6px;
          padding: 10px 12px;
          font-size: 13px;
          margin-bottom: 16px;
        }
        .bmet-auth-notice {
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #065f46;
          border-radius: 6px;
          padding: 10px 12px;
          font-size: 13px;
          margin-bottom: 16px;
        }
        .bmet-auth-switch {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f1f5f9;
          text-align: center;
          font-size: 13px;
          color: #6b7280;
        }
        .bmet-auth-switch button {
          background: none;
          border: none;
          padding: 0;
          color: #1f2937;
          font-weight: 600;
          text-decoration: underline;
          cursor: pointer;
        }
      `}</style>

      <h1 className="bmet-auth-brand">Bmetseba</h1>

      <div className="bmet-auth-card">
        <h2 className="bmet-auth-title">
          {mode === "login" ? "Sign in to Bmetseba" : "Create Bmetseba Account"}
        </h2>
        <p className="bmet-auth-sub">
          {mode === "login"
            ? "Enter your credentials to continue"
            : "Register an account to verify BMET clearance"}
        </p>

        {error && <div className="bmet-auth-error">{error}</div>}
        {notice && <div className="bmet-auth-notice">{notice}</div>}

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-email">
                Email
              </label>
              <input
                id="bmet-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-password">
                Password
              </label>
              <input
                id="bmet-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <label className="bmet-auth-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <div className="bmet-auth-actions">
              <button
                type="button"
                className="bmet-auth-forgot"
                onClick={() => {
                  setError("");
                  setNotice(
                    "Please contact the administrator to reset your Bmetseba password."
                  );
                }}
              >
                Forgot your password?
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bmet-auth-btn"
              >
                {loading ? "Signing in..." : "LOG IN"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-reg-name">
                Full Name
              </label>
              <input
                id="bmet-reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-reg-email">
                Email
              </label>
              <input
                id="bmet-reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-reg-pass">
                Password
              </label>
              <input
                id="bmet-reg-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <div className="bmet-auth-field">
              <label className="bmet-auth-label" htmlFor="bmet-reg-confirm">
                Confirm Password
              </label>
              <input
                id="bmet-reg-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bmet-auth-input"
              />
            </div>

            <div className="bmet-auth-actions">
              <button
                type="submit"
                disabled={loading}
                className="bmet-auth-btn"
              >
                {loading ? "Creating..." : "REGISTER"}
              </button>
            </div>
          </form>
        )}

        <div className="bmet-auth-switch">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setNotice("");
                }}
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setNotice("");
                }}
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
