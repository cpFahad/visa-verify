"use client";

import { useState } from "react";

interface Props {
  onBack: () => void;
  onOpenLogin: () => void;
}

export function NewZealandRegister({ onBack, onOpenLogin }: Props) {
  const [familyName, setFamilyName] = useState("");
  const [givenNames, setGivenNames] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/nz/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyName: familyName.trim(),
          givenNames: givenNames.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setErrorMessage(json.message || "Failed to create account.");
        return;
      }
      setSuccessMessage(
        json.message || "Account created successfully. Please log in."
      );
      setFamilyName("");
      setGivenNames("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nzr-root">
      <style>{`
        .nzr-root * { box-sizing: border-box; margin: 0; padding: 0; }
        .nzr-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #2b2b2b; background: #f4f7fa; min-height: 100vh; display: flex; flex-direction: column; }

        .nzr-header { background: #fff; border-bottom: 1px solid #ddd; padding: 0 20px; }
        .nzr-header-in { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 72px; }
        .nzr-logo { display: flex; align-items: center; gap: 12px; background: none; border: none; cursor: pointer; text-align: left; font-family: inherit; }
        .nzr-logo svg { width: 50px; height: 38px; flex-shrink: 0; }
        .nzr-logo-text { font-size: 15px; font-weight: 600; line-height: 1.3; color: #1a1a1a; }
        .nzr-logo-text span { display: block; font-size: 12px; font-weight: 400; color: #555; }

        .nzr-nav { background: #005b99; padding: 0 20px; }
        .nzr-nav-in { max-width: 1140px; margin: 0 auto; display: flex; }
        .nzr-nav button { color: #fff; background: none; border: none; padding: 12px 18px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit; }

        .nzr-wrap { max-width: 520px; width: 100%; margin: 50px auto; padding: 0 20px; flex: 1; }
        .nzr-card { background: #fff; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,.07); padding: 36px 32px; }
        .nzr-card h1 { font-size: 24px; font-weight: 700; color: #1a1a1a; margin: 0 0 6px; }
        .nzr-sub { font-size: 14px; color: #555; margin: 0 0 24px; }

        .nzr-field { margin-bottom: 18px; }
        .nzr-field label { display: block; font-size: 13px; font-weight: 600; color: #1a3a5c; margin-bottom: 6px; }
        .nzr-field input { width: 100%; padding: 11px 14px; border: 1px solid #c5cdd8; border-radius: 5px; font-size: 14px; outline: none; color: #1a1a1a; background: #fff; }
        .nzr-field input:focus { border-color: #005b99; box-shadow: 0 0 0 3px rgba(0,91,153,.12); }
        .nzr-hint { font-size: 12px; color: #777; margin-top: 4px; }
        .nzr-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        .nzr-submit { width: 100%; padding: 13px; background: #005b99; color: #fff; border: none; border-radius: 5px; font-size: 15px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .nzr-submit:hover { background: #004a80; }
        .nzr-submit:disabled { opacity: 0.65; cursor: not-allowed; }

        .nzr-err { margin-bottom: 16px; padding: 12px 14px; background: #fdecea; border: 1px solid #f4c7c3; border-radius: 5px; color: #b42318; font-size: 14px; }
        .nzr-ok { margin-bottom: 16px; padding: 12px 14px; background: #e6f4ea; border: 1px solid #b7e1c8; border-radius: 5px; color: #1e7e34; font-size: 14px; }
        .nzr-ok button { background: none; border: none; color: #1e7e34; font-weight: 700; text-decoration: underline; cursor: pointer; margin-left: 6px; font-size: 14px; font-family: inherit; }

        .nzr-meta { margin-top: 16px; font-size: 14px; color: #555; text-align: center; }
        .nzr-meta button { color: #005b99; font-weight: 600; background: none; border: none; cursor: pointer; font-size: 14px; font-family: inherit; }
        .nzr-meta button:hover { text-decoration: underline; }

        .nzr-footer { background: #082a3e; padding: 20px; text-align: center; margin-top: auto; color: #7aa8cc; font-size: 12px; }

        @media (max-width: 520px) {
          .nzr-card { padding: 24px 18px; }
          .nzr-row2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <header className="nzr-header">
        <div className="nzr-header-in">
          <button type="button" className="nzr-logo" onClick={onBack}>
            <svg viewBox="0 0 60 45" xmlns="http://www.w3.org/2000/svg">
              <rect width="60" height="45" fill="#00247d" />
              <g fill="#cc142b">
                <polygon points="37,11 38.5,16 43.5,16 39.5,19 41,24 37,21 33,24 34.5,19 30.5,16 35.5,16" />
                <polygon points="47,18 48,21 51,21 48.5,23 49.5,26 47,24 44.5,26 45.5,23 43,21 46,21" />
                <polygon points="47,6 48,9 51,9 48.5,11 49.5,14 47,12 44.5,14 45.5,11 43,9 46,9" />
                <polygon points="43,30 44,33 47,33 44.5,35 45.5,38 43,36 40.5,38 41.5,35 39,33 42,33" />
              </g>
            </svg>
            <div className="nzr-logo-text">
              NEW ZEALAND GOVERNMENT
              <span>Immigration New Zealand</span>
            </div>
          </button>
        </div>
      </header>

      <nav className="nzr-nav">
        <div className="nzr-nav-in">
          <button type="button" onClick={onBack}>
            Home
          </button>
        </div>
      </nav>

      <div className="nzr-wrap">
        <div className="nzr-card">
          <h1>Create an account</h1>
          <p className="nzr-sub">Set up your Visa Verification Service account</p>

          {errorMessage && <div className="nzr-err">{errorMessage}</div>}
          {successMessage && (
            <div className="nzr-ok">
              {successMessage}
              <button type="button" onClick={onOpenLogin}>
                Log in now &rarr;
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="nzr-row2">
              <div className="nzr-field">
                <label htmlFor="nzr-family">Family name *</label>
                <input
                  id="nzr-family"
                  type="text"
                  required
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                />
              </div>
              <div className="nzr-field">
                <label htmlFor="nzr-given">Given names</label>
                <input
                  id="nzr-given"
                  type="text"
                  value={givenNames}
                  onChange={(e) => setGivenNames(e.target.value)}
                />
              </div>
            </div>

            <div className="nzr-field">
              <label htmlFor="nzr-email">Email address *</label>
              <input
                id="nzr-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="nzr-field">
              <label htmlFor="nzr-pass">Password *</label>
              <input
                id="nzr-pass"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="nzr-hint">Minimum 6 characters</div>
            </div>

            <div className="nzr-field">
              <label htmlFor="nzr-confirm">Confirm password *</label>
              <input
                id="nzr-confirm"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="nzr-submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="nzr-meta">
            Already have an account?{" "}
            <button type="button" onClick={onOpenLogin}>
              Log in
            </button>
          </p>
        </div>
      </div>

      <footer className="nzr-footer">
        Te Kāwanatanga o Aotearoa &mdash; New Zealand Government &middot; Crown copyright &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
