"use client";

import { useState } from "react";
import type { NzSessionUser } from "@/lib/newzealand/auth";

interface Props {
  onBack: () => void;
  onOpenRegister: () => void;
  onLoginSuccess: (user: NzSessionUser) => void;
}

export function NewZealandLogin({
  onBack,
  onOpenRegister,
  onLoginSuccess,
}: Props) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/nz/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        user?: NzSessionUser;
      };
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
    <div className="rm-root">
      <style>{`
        .rm-root * { box-sizing: border-box; margin: 0; padding: 0; }
        .rm-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #333; background: #fff; min-height: 100vh; display: flex; flex-direction: column; }

        .rm-header { background: #000; padding: 0 32px; min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .rm-logo-btn { background: none; border: none; cursor: pointer; display: flex; align-items: center; padding: 0; }
        .rm-logo-btn img { height: 76px; width: auto; display: block; object-fit: contain; }
        .rm-nz-btn { background: none; border: none; cursor: pointer; display: flex; align-items: center; padding: 0; }
        .rm-nz-btn img { height: 50px; width: auto; display: block; object-fit: contain; }

        .rm-notice-top { background: #f0f0f0; }
        .rm-notice-bar { max-width: 860px; border-bottom: 1px solid #ddd; padding: 18px 32px; }
        .rm-back-btn { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; color: #333; background: none; border: none; cursor: pointer; margin-bottom: 24px; font-family: inherit; }
        .rm-back-btn:hover { text-decoration: underline; }
        .rm-notice-bar p { font-size: 15px; line-height: 1.6; color: #333; margin-bottom: 10px; }
        .rm-notice-bar p:last-child { margin-bottom: 0; }
        .rm-notice-bar p strong { color: #000; }

        .rm-main { flex: 1; display: flex; max-width: 1080px; margin: 0 auto; width: 100%; padding: 48px 32px; gap: 0; }
        .rm-left { flex: 0 0 430px; padding-right: 48px; border-right: 1px solid #e0e0e0; }
        .rm-right { flex: 1; padding-left: 48px; }

        .rm-heading { font-size: 40px; font-weight: 400; color: #c0390c; margin-bottom: 12px; line-height: 1.2; }
        .rm-heading strong { font-weight: 700; }
        .rm-subtext { font-size: 15px; color: #333; margin-bottom: 24px; line-height: 1.6; }

        .rm-field { margin-bottom: 16px; }
        .rm-field input { width: 100%; padding: 13px 14px; border: 1px solid #ccc; border-radius: 5px; font-size: 15px; outline: none; color: #333; background: #fff; }
        .rm-field input::placeholder { color: #999; }
        .rm-field input:focus { border-color: #c0390c; box-shadow: 0 0 0 3px rgba(192,57,12,.15); }

        .rm-error { margin-bottom: 16px; padding: 12px 14px; background: #fdecea; border: 1px solid #f4c7c3; border-radius: 5px; color: #b42318; font-size: 14px; }

        .rm-btn { display: inline-flex; align-items: center; gap: 10px; padding: 14px 28px; background: #c0390c; color: #fff; border: none; border-radius: 28px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 6px; transition: background .2s; font-family: inherit; }
        .rm-btn:hover { background: #a83009; }
        .rm-btn:disabled { opacity: 0.65; cursor: not-allowed; }
        .rm-btn-icon { width: 28px; height: 28px; background: rgba(255,255,255,.25); border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        .rm-forgot { margin-top: 16px; font-size: 14px; }
        .rm-forgot a { color: #c0390c; text-decoration: underline; }
        .rm-create-desc { font-size: 15px; color: #333; line-height: 1.6; margin-bottom: 18px; }
        .rm-create-desc a { color: #c0390c; text-decoration: underline; }

        .rm-footer { background: #c0390c; padding: 24px 32px 20px; }
        .rm-footer-links { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,.35); }
        .rm-footer-left { display: flex; gap: 24px; flex-wrap: wrap; }
        .rm-footer-left a, .rm-footer-lang a { color: #fff; font-size: 14px; text-decoration: none; }
        .rm-footer-left a:hover, .rm-footer-lang a:hover { text-decoration: underline; }
        .rm-footer-lang { display: flex; gap: 10px; align-items: center; }
        .rm-footer-lang .active { font-weight: 700; }
        .rm-footer-copy { margin-top: 14px; font-size: 13px; color: rgba(255,255,255,.85); }

        @media (max-width: 780px) {
          .rm-main { flex-direction: column; padding: 28px 20px; }
          .rm-left { padding-right: 0; border-right: none; border-bottom: 1px solid #e0e0e0; padding-bottom: 32px; margin-bottom: 32px; flex: none; }
          .rm-right { padding-left: 0; }
          .rm-header { padding: 8px 16px; }
          .rm-notice-bar { padding: 14px 16px; }
        }
      `}</style>

      <header className="rm-header">
        <button type="button" className="rm-logo-btn" onClick={onBack}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/zn/realme-logo.png" alt="RealMe" />
        </button>
        <button type="button" className="rm-nz-btn" onClick={onBack}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/zn/nz-logo.png" alt="Immigration New Zealand" />
        </button>
      </header>

      <div className="rm-notice-top">
        <div className="rm-notice-bar">
          <button type="button" className="rm-back-btn" onClick={onBack}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 8 8 12 12 16" />
              <line x1="16" y1="12" x2="8" y2="12" />
            </svg>
            <strong>Go back to Immigration New Zealand</strong>
          </button>
          <p>
            <strong>Outage to RealMe verified identity portal &ndash; 9pm, Friday 20 March to 11pm, Sunday 22 March</strong>{" "}
            We&apos;re upgrading our RealMe verified identity service. You will be unable to apply for a verified identity, or manage an existing verified identity, during this upgrade. The RealMe login service is not impacted and can be used as usual.
          </p>
          <p>
            <strong>Complete your verified identity application by 5pm, Friday 20 March</strong>{" "}
            If you apply for a verified identity and are required to take your photo online or visit a RealMe partner store, please complete it before the upgrade window.
          </p>
        </div>
      </div>

      <div className="rm-main">
        <div className="rm-left">
          <h1 className="rm-heading">
            Log in with <strong>RealMe</strong>
          </h1>
          <p className="rm-subtext">
            You&apos;ve been redirected here so you can log in with RealMe
          </p>

          {errorMessage && <div className="rm-error">{errorMessage}</div>}

          <form onSubmit={handleSubmit}>
            <div className="rm-field">
              <input
                type="text"
                required
                autoComplete="username"
                placeholder="Username or Email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="rm-field">
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="rm-btn" disabled={loading}>
              <span className="rm-btn-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 26 26" fill="none">
                  <path
                    d="M13 4C8.03 4 4 8.03 4 13s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm0 2c1.5 0 2.9.43 4.08 1.17L6.17 17.08A6.96 6.96 0 0 1 6 13c0-3.86 3.14-7 7-7zm0 14c-1.5 0-2.9-.43-4.08-1.17l10.91-10.91A6.96 6.96 0 0 1 20 13c0 3.86-3.14 7-7 7z"
                    fill="white"
                  />
                </svg>
              </span>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="rm-forgot">
            <a href="#forgot" onClick={(e) => e.preventDefault()}>
              Forgot Username
            </a>{" "}
            or{" "}
            <a href="#forgot" onClick={(e) => e.preventDefault()}>
              Forgot Password?
            </a>
          </div>
        </div>

        <div className="rm-right">
          <h2 className="rm-heading">
            Create a <strong>RealMe</strong> login
          </h2>
          <p className="rm-create-desc">
            To access this service you need a{" "}
            <a href="#create" onClick={(e) => { e.preventDefault(); onOpenRegister(); }}>
              RealMe login.
            </a>
          </p>
          <p className="rm-create-desc">
            You&apos;ll be able to access a range of services with a single username and password. RealMe is designed to protect your privacy and security.
          </p>
          <button type="button" className="rm-btn" onClick={onOpenRegister}>
            <span className="rm-btn-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 16 16 12 12 8" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </span>
            Create a RealMe login
          </button>
        </div>
      </div>

      <footer className="rm-footer">
        <div className="rm-footer-links">
          <div className="rm-footer-left">
            <a href="#help" onClick={(e) => e.preventDefault()}>Help &amp; contact us</a>
            <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of use</a>
            <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy</a>
            <a href="#about" onClick={(e) => e.preventDefault()}>About this site</a>
          </div>
          <div className="rm-footer-lang">
            <a href="#en" className="active" onClick={(e) => e.preventDefault()}>English</a>
            <a href="#zh" onClick={(e) => e.preventDefault()}>中文</a>
          </div>
        </div>
        <div className="rm-footer-copy">&copy; New Zealand Government.</div>
      </footer>
    </div>
  );
}
