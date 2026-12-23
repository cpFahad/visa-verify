"use client";

import { useState } from "react";
import type { UbSessionUser } from "@/lib/us-bangla/auth";

interface Props {
  user: UbSessionUser | null;
  activeNav?: string;
  onHome: () => void;
  onLogin: () => void;
  onVerify: () => void;
  onLogout: () => void;
}

const ANNOUNCEMENT =
  "Effective from 22 January 2026, all US-Bangla Airlines flights will operate from Terminal 3 (T3) at Guangzhou Baiyun Intl Airport (CAN).";

export function UsBanglaHeader({
  user,
  activeNav = "book",
  onHome,
  onLogin,
  onVerify,
  onLogout,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItem = (label: string, key: string, extra?: string, onClick?: () => void) => (
    <button
      type="button"
      onClick={() => {
        setMenuOpen(false);
        onClick?.();
      }}
      className={`ub-nav-item ${extra || ""} ${activeNav === key ? "active" : ""}`}
    >
      {label}
    </button>
  );

  return (
    <>
      <style>{`
        .ub-announce { background: #fff; border-bottom: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,.03); }
        .ub-announce-inner { max-width: 1280px; margin: 0 auto; display: flex; align-items: center; min-height: 52px; }
        .ub-announce-logo { display: flex; align-items: center; padding: 10px 24px 10px 20px; border-right: 1px solid #e2e8f0; background: none; border-top: none; border-bottom: none; border-left: none; cursor: pointer; flex-shrink: 0; }
        .ub-announce-logo img { height: 38px; width: auto; display: block; object-fit: contain; }
        .ub-announce-msg { display: flex; align-items: center; gap: 12px; padding: 8px 24px; flex: 1; overflow: hidden; }
        .ub-announce-label { display: inline-flex; align-items: center; gap: 6px; color: #cc0000; background: rgba(204,0,0,.08); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; flex-shrink: 0; text-transform: uppercase; letter-spacing: .04em; }
        .ub-announce-text { font-size: 13.5px; font-weight: 500; color: #334155; line-height: 1.45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .ub-navbar { background: #1e1e1e; position: sticky; top: 0; z-index: 100; box-shadow: 0 4px 20px rgba(0,0,0,.25); }
        .ub-navbar-inner { max-width: 1280px; margin: 0 auto; display: flex; align-items: stretch; background: #262626; justify-content: space-between; min-height: 48px; }
        .ub-navbar-menu { display: flex; align-items: stretch; justify-content: space-between; width: 100%; }
        .ub-navbar-left, .ub-navbar-right { display: flex; align-items: stretch; }
        .ub-nav-item { display: flex; align-items: center; padding: 0 18px; color: #e2e8f0; font-size: 13.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; border: none; border-bottom: 3px solid transparent; background: transparent; cursor: pointer; font-family: inherit; transition: all .2s; }
        .ub-nav-item:hover { color: #fff; background: rgba(255,255,255,.08); border-bottom-color: #cc0000; }
        .ub-nav-item.active { color: #fff; border-bottom-color: #cc0000; background: rgba(204,0,0,.15); }
        .ub-nav-item.nav-loyalty { color: #38bdf8; }
        .ub-nav-item.nav-loyalty:hover { color: #7dd3fc; border-bottom-color: #38bdf8; }
        .ub-nav-locale { display: flex; align-items: center; gap: 8px; padding: 0 14px; color: #e2e8f0; font-size: 13px; font-weight: 700; letter-spacing: .05em; white-space: nowrap; }
        .bd-flag { width: 18px; height: 12px; border-radius: 2px; background: #006a4e; position: relative; display: inline-block; flex-shrink: 0; }
        .bd-flag::after { content: ''; width: 7px; height: 7px; background: #f42a41; border-radius: 50%; position: absolute; left: 4px; top: 50%; transform: translateY(-50%); }
        .ub-nav-divider { width: 1px; background: rgba(255,255,255,.12); margin: 10px 0; }
        .ub-nav-login { display: flex; align-items: center; gap: 8px; padding: 0 20px; color: #fff; border: none; border-left: 1px solid rgba(255,255,255,.1); font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; background: rgba(204,0,0,.85); cursor: pointer; font-family: inherit; }
        .ub-nav-login:hover { background: #a90000; }
        .ub-nav-verify { display: flex; align-items: center; padding: 7px 16px; margin: 6px 12px; background: #cc0000; color: #fff; border: none; font-size: 12px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; border-radius: 4px; cursor: pointer; white-space: nowrap; }
        .ub-nav-logout { display: flex; align-items: center; padding: 0 16px; color: #fca5a5; font-size: 12px; font-weight: 700; text-transform: uppercase; border: none; border-left: 1px solid rgba(255,255,255,.08); background: transparent; cursor: pointer; }
        .ub-nav-logout:hover { background: rgba(204,0,0,.3); color: #fff; }
        .ub-mobile-toggle { display: none; background: transparent; border: none; color: #fff; padding: 12px 18px; cursor: pointer; align-items: center; justify-content: space-between; width: 100%; font-size: 13px; font-weight: 700; letter-spacing: .05em; }

        @media (max-width: 992px) {
          .ub-announce-inner { flex-direction: column; align-items: stretch; }
          .ub-announce-logo { justify-content: center; border-right: none; border-bottom: 1px solid #e2e8f0; }
          .ub-announce-msg { justify-content: center; }
          .ub-announce-text { white-space: normal; text-align: center; font-size: 12.5px; }
          .ub-mobile-toggle { display: flex; }
          .ub-navbar-inner { flex-direction: column; }
          .ub-navbar-menu { display: none; flex-direction: column; background: #1e1e1e; border-top: 1px solid rgba(255,255,255,.1); padding: 8px 0; }
          .ub-navbar-menu.open { display: flex; }
          .ub-navbar-left, .ub-navbar-right { flex-direction: column; width: 100%; }
          .ub-nav-item { padding: 12px 24px; border-bottom: none; border-left: 4px solid transparent; width: 100%; justify-content: flex-start; }
          .ub-nav-item.active, .ub-nav-item:hover { border-left-color: #cc0000; border-bottom-color: transparent; }
          .ub-nav-locale { padding: 12px 24px; }
          .ub-nav-divider { display: none; }
          .ub-nav-login, .ub-nav-logout { padding: 14px 24px; justify-content: center; border-left: none; }
          .ub-nav-verify { margin: 10px 24px; justify-content: center; }
        }
        @media print { .ub-announce, .ub-navbar { display: none !important; } }
      `}</style>

      <div className="ub-announce">
        <div className="ub-announce-inner">
          <button type="button" className="ub-announce-logo" onClick={onHome}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines Logo" />
          </button>
          <div className="ub-announce-msg">
            <span className="ub-announce-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Announcement
            </span>
            <span className="ub-announce-text">{ANNOUNCEMENT}</span>
          </div>
        </div>
      </div>

      <nav className="ub-navbar">
        <div className="ub-navbar-inner">
          <button
            type="button"
            className="ub-mobile-toggle"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span>MENU &amp; NAVIGATION</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </>
              )}
            </svg>
          </button>

          <div className={`ub-navbar-menu ${menuOpen ? "open" : ""}`}>
            <div className="ub-navbar-left">
              {navItem("BOOK", "book", "", onHome)}
              {navItem("MANAGE", "manage", "", onVerify)}
              {navItem("EXPERIENCE", "experience")}
              {navItem("OUR SKIES", "our-skies")}
              {navItem("LOYALTY", "loyalty", "nav-loyalty")}
              {navItem("HOLIDAYS", "holidays")}
            </div>
            <div className="ub-navbar-right">
              {navItem("FLIGHT STATUS", "flight-status", "", onVerify)}
              {navItem("HELP", "help")}
              <span className="ub-nav-locale">
                <span className="bd-flag" /> BD
              </span>
              <div className="ub-nav-divider" />
              {user ? (
                <>
                  <button type="button" className="ub-nav-verify" onClick={() => { setMenuOpen(false); onVerify(); }}>
                    Verify Ticket
                  </button>
                  <button type="button" className="ub-nav-logout" onClick={() => { setMenuOpen(false); onLogout(); }}>
                    Logout
                  </button>
                </>
              ) : (
                <button type="button" className="ub-nav-login" onClick={() => { setMenuOpen(false); onLogin(); }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  LOGIN
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
