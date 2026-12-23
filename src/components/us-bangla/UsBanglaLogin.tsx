"use client";

import { useState } from "react";
import type { UbSessionUser } from "@/lib/us-bangla/auth";
import { UsBanglaHeader } from "./UsBanglaHeader";
import { UsBanglaFooter } from "./UsBanglaFooter";

interface Props {
  onHome: () => void;
  onOpenRegister: () => void;
  onVerify: () => void;
  onLoginSuccess: (user: UbSessionUser) => void;
}

export function UsBanglaLogin({ onHome, onOpenRegister, onVerify, onLoginSuccess }: Props) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/ub/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string; user?: UbSessionUser };
      if (!res.ok || !json.ok || !json.user) {
        setErrorMessage(json.message || "Invalid username/email or password.");
        return;
      }
      onLoginSuccess(json.user);
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f4f6f9" }}>
      <style>{`
        .ublg-page { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 20px 60px; background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%); font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        .ublg-title { font-size: 36px; font-weight: 900; color: #0d2b8e; text-align: center; margin: 0 0 24px; letter-spacing: -.02em; }
        .ublg-card { background: #fff; border-radius: 16px; padding: 40px; width: 100%; max-width: 720px; box-shadow: 0 10px 30px -5px rgba(0,0,0,.1); border: 1px solid #e2e8f0; }
        .ublg-err { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; font-size: 14px; font-weight: 600; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; }
        .ublg-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 28px; }
        .ublg-wrap { position: relative; }
        .ublg-wrap input { width: 100%; padding: 15px 46px 15px 18px; border: 1.5px solid #cbd5e1; border-radius: 8px; background: #fff; font-size: 15px; color: #0f172a; outline: none; }
        .ublg-wrap input:focus { border-color: #0d2b8e; box-shadow: 0 0 0 3px rgba(13,43,142,.15); }
        .ublg-eye { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #64748b; font-size: 13px; font-weight: 700; }
        .ublg-actions { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .ublg-forgot { font-size: 14.5px; font-weight: 700; color: #0d2b8e; text-decoration: none; }
        .ublg-submit { padding: 14px 48px; background: linear-gradient(135deg, #cc0000, #aa0000); color: #fff; font-size: 15px; font-weight: 800; border: none; border-radius: 50px; cursor: pointer; text-transform: uppercase; letter-spacing: .03em; box-shadow: 0 4px 14px rgba(204,0,0,.35); }
        .ublg-bottom { display: flex; gap: 16px; margin-top: 32px; flex-wrap: wrap; width: 100%; max-width: 720px; }
        .ublg-navy { flex: 1; min-width: 220px; padding: 14px 36px; background: #0d2b8e; color: #fff; font-size: 14px; font-weight: 700; border-radius: 50px; border: none; cursor: pointer; text-transform: uppercase; letter-spacing: .03em; box-shadow: 0 4px 12px rgba(13,43,142,.3); }
        @media (max-width: 600px) { .ublg-card { padding: 28px 20px; } .ublg-inputs { grid-template-columns: 1fr; } .ublg-title { font-size: 28px; } .ublg-submit { width: 100%; } }
      `}</style>

      <UsBanglaHeader user={null} activeNav="" onHome={onHome} onLogin={() => {}} onVerify={onVerify} onLogout={() => {}} />

      <div className="ublg-page">
        <h1 className="ublg-title">Account Login</h1>
        <div className="ublg-card">
          {errorMessage && <div className="ublg-err">{errorMessage}</div>}
          <form onSubmit={handleSubmit}>
            <div className="ublg-inputs">
              <div className="ublg-wrap">
                <input
                  type="text"
                  placeholder="Email address / Username"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div className="ublg-wrap">
                <input
                  type={showPw ? "text" : "password"}
                  placeholder="Password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="ublg-eye" onClick={() => setShowPw((v) => !v)}>
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div className="ublg-actions">
              <a href="#forgot" className="ublg-forgot" onClick={(e) => e.preventDefault()}>
                &rsaquo; Forgot password?
              </a>
              <button type="submit" className="ublg-submit" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
            </div>
          </form>
        </div>
        <div className="ublg-bottom">
          <button type="button" className="ublg-navy" onClick={onOpenRegister}>
            Create New Account
          </button>
          <button type="button" className="ublg-navy" onClick={onVerify}>
            Verify Ticket Directly
          </button>
        </div>
      </div>

      <UsBanglaFooter />
    </div>
  );
}
