"use client";

import { useState } from "react";
import { UsBanglaHeader } from "./UsBanglaHeader";
import { UsBanglaFooter } from "./UsBanglaFooter";

interface Props {
  onHome: () => void;
  onOpenLogin: () => void;
  onVerify: () => void;
}

export function UsBanglaRegister({ onHome, onOpenLogin, onVerify }: Props) {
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
      const res = await fetch("/api/ub/auth/register", {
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
      setSuccessMessage(json.message || "Account created successfully. Please log in.");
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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f4f6f9" }}>
      <style>{`
        .ubrg-wrap { max-width: 600px; width: 90%; margin: 48px auto 60px; flex: 1; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        .ubrg-card { background: #fff; border-radius: 16px; box-shadow: 0 10px 30px -5px rgba(0,0,0,.1); padding: 40px; border: 1px solid #e2e8f0; }
        .ubrg-card h1 { font-size: 28px; font-weight: 900; color: #0d2b8e; margin: 0 0 6px; }
        .ubrg-sub { font-size: 14px; color: #64748b; margin: 0 0 24px; }
        .ubrg-field { margin-bottom: 18px; }
        .ubrg-field label { display: block; font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
        .ubrg-field input { width: 100%; padding: 13px 16px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14.5px; color: #0f172a; outline: none; }
        .ubrg-field input:focus { border-color: #0d2b8e; box-shadow: 0 0 0 3px rgba(13,43,142,.12); }
        .ubrg-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .ubrg-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #cc0000, #aa0000); color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 800; cursor: pointer; text-transform: uppercase; letter-spacing: .03em; margin-top: 6px; }
        .ubrg-err { margin-bottom: 18px; padding: 14px 16px; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; color: #991b1b; font-size: 14px; font-weight: 600; }
        .ubrg-ok { margin-bottom: 18px; padding: 14px 16px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; color: #166534; font-size: 14px; font-weight: 600; }
        .ubrg-ok button { background: none; border: none; color: #166534; font-weight: 800; margin-left: 8px; cursor: pointer; text-decoration: underline; }
        .ubrg-meta { margin-top: 22px; font-size: 14px; color: #64748b; text-align: center; }
        .ubrg-meta button { color: #0d2b8e; font-weight: 700; background: none; border: none; cursor: pointer; }
        @media (max-width: 580px) { .ubrg-card { padding: 28px 20px; } .ubrg-row2 { grid-template-columns: 1fr; gap: 0; } }
      `}</style>

      <UsBanglaHeader user={null} activeNav="" onHome={onHome} onLogin={onOpenLogin} onVerify={onVerify} onLogout={() => {}} />

      <div className="ubrg-wrap">
        <div className="ubrg-card">
          <h1>Create an Account</h1>
          <p className="ubrg-sub">Set up your Ticket Verification Service account</p>

          {errorMessage && <div className="ubrg-err">{errorMessage}</div>}
          {successMessage && (
            <div className="ubrg-ok">
              {successMessage}
              <button type="button" onClick={onOpenLogin}>Log in now &rarr;</button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="ubrg-row2">
              <div className="ubrg-field">
                <label htmlFor="ubrg-fn">Family Name *</label>
                <input id="ubrg-fn" type="text" required value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
              </div>
              <div className="ubrg-field">
                <label htmlFor="ubrg-gn">Given Names</label>
                <input id="ubrg-gn" type="text" value={givenNames} onChange={(e) => setGivenNames(e.target.value)} />
              </div>
            </div>
            <div className="ubrg-field">
              <label htmlFor="ubrg-em">Email Address *</label>
              <input id="ubrg-em" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="ubrg-field">
              <label htmlFor="ubrg-pw">Password *</label>
              <input id="ubrg-pw" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Minimum 6 characters</div>
            </div>
            <div className="ubrg-field">
              <label htmlFor="ubrg-cpw">Confirm Password *</label>
              <input id="ubrg-cpw" type="password" required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <button type="submit" className="ubrg-btn" disabled={loading}>
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <p className="ubrg-meta">
            Already have an account?{" "}
            <button type="button" onClick={onOpenLogin}>Log in</button>
          </p>
        </div>
      </div>

      <UsBanglaFooter />
    </div>
  );
}
