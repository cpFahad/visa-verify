"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { hasValue } from "@/lib/field-utils";
import type { NzSessionUser } from "@/lib/newzealand/auth";
import { NewZealandLanding } from "@/components/newzealand/NewZealandLanding";
import { NewZealandLogin } from "@/components/newzealand/NewZealandLogin";
import { NewZealandRegister } from "@/components/newzealand/NewZealandRegister";
import { NewZealandDocuments } from "@/components/newzealand/NewZealandDocuments";
import {
  formatNzDate,
  getNzExtra,
  getNzImgUrl,
  getNzStatusMeta,
  type NzVerifyRecord,
} from "@/lib/newzealand/format";

type ViewMode = "landing" | "login" | "register" | "status" | "docs";

interface PendingSearch {
  id?: string;
  q?: string;
  openDocs?: boolean;
}

function NewZealandVerifyInner({
  categorySlug = "newzealand",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<NzSessionUser | null>(null);
  const [mode, setMode] = useState<ViewMode>("landing");
  const [pendingSearch, setPendingSearch] = useState<PendingSearch | null>(null);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<NzVerifyRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function runSearch(
    params: { id?: string; q?: string },
    openDocs = false
  ) {
    setMode("status");
    setLoading(true);
    setSearched(true);
    setRecord(null);
    setErrorMessage("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.status === 401 && json?.requireLogin) {
        setUser(null);
        setPendingSearch({ ...params, openDocs });
        setMode("login");
        return;
      }
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record as NzVerifyRecord);
        if (openDocs) setMode("docs");
      } else {
        setErrorMessage("No New Zealand visa found for this number.");
      }
    } catch {
      setErrorMessage("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      let currentUser: NzSessionUser | null = null;
      try {
        const res = await fetch("/api/nz/auth/me", { cache: "no-store" });
        const json = (await res.json()) as { user?: NzSessionUser | null };
        currentUser = json?.user || null;
      } catch {
        currentUser = null;
      }
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);

      const id = (searchParams.get("id") || "").trim();
      const q = (
        searchParams.get("q") ||
        searchParams.get("passport") ||
        searchParams.get("visa") ||
        ""
      ).trim();
      const viewParam = (searchParams.get("view") || "").trim().toLowerCase();
      const pathLower =
        typeof window !== "undefined"
          ? window.location.pathname.toLowerCase()
          : "";
      const wantsDocs =
        viewParam === "docs" || pathLower.endsWith("verified-visa.php");

      if (pathLower.endsWith("register.php")) {
        setMode(currentUser ? "status" : "register");
        return;
      }
      if (pathLower.endsWith("login.php")) {
        setMode(currentUser ? "status" : "login");
        return;
      }

      if (id || q) {
        if (q) setKeyword(q);
        if (!currentUser) {
          setPendingSearch({ id: id || undefined, q: q || undefined, openDocs: wantsDocs });
          setMode("login");
          return;
        }
        void runSearch({ id: id || undefined, q: q || undefined }, wantsDocs);
        return;
      }

      if (
        viewParam === "status" ||
        pathLower.endsWith("check-status.php") ||
        pathLower.endsWith("verified-visa.php")
      ) {
        setMode(currentUser ? "status" : "login");
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function handleLogout() {
    await fetch("/api/nz/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setRecord(null);
    setSearched(false);
    setErrorMessage("");
    setPendingSearch(null);
    setMode("landing");
  }

  function openVerify(initialQ?: string) {
    if (initialQ) setKeyword(initialQ);
    if (!user) {
      if (initialQ) setPendingSearch({ q: initialQ });
      setMode("login");
      return;
    }
    setMode("status");
    if (initialQ) {
      void runSearch({ q: initialQ });
    }
  }

  function handleLoginSuccess(loggedInUser: NzSessionUser) {
    setUser(loggedInUser);
    const pending = pendingSearch;
    setPendingSearch(null);
    if (pending && (pending.id || pending.q)) {
      if (pending.q) setKeyword(pending.q);
      void runSearch(
        { id: pending.id, q: pending.q },
        Boolean(pending.openDocs)
      );
      return;
    }
    setMode("status");
  }

  if (!authReady) {
    return (
      <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif", color: "#555" }}>
        Loading New Zealand Immigration Portal...
      </div>
    );
  }

  if (mode === "login") {
    return (
      <NewZealandLogin
        onBack={() => setMode("landing")}
        onOpenRegister={() => setMode("register")}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (mode === "register") {
    return (
      <NewZealandRegister
        onBack={() => setMode("landing")}
        onOpenLogin={() => setMode("login")}
      />
    );
  }

  if (mode === "landing") {
    return (
      <NewZealandLanding
        user={user}
        onOpenLogin={() => setMode(user ? "status" : "login")}
        onOpenRegister={() => setMode(user ? "status" : "register")}
        onOpenVerify={openVerify}
        onLogout={() => void handleLogout()}
      />
    );
  }

  if (!user) {
    return (
      <NewZealandLogin
        onBack={() => setMode("landing")}
        onOpenRegister={() => setMode("register")}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (mode === "docs" && record) {
    return (
      <NewZealandDocuments record={record} onBack={() => setMode("status")} />
    );
  }

  const photoUrl = record ? getNzImgUrl(record.applicantImage) : "";
  const statusMeta = getNzStatusMeta(record?.status);
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/newzealand?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Visa Number", record.visaNumber || getNzExtra(record, "visaNumber")],
        [
          "Reference Number",
          record.refNumber ||
            getNzExtra(
              record,
              "refNumber",
              "nzetaReferenceNumber",
              "visaApplicationReference"
            ),
        ],
        ["Full Name", record.fullName || getNzExtra(record, "name", "fullName")],
        [
          "Passport Number",
          record.passportNumber ||
            getNzExtra(record, "passportNumber", "passportNo"),
        ],
        [
          "Nationality",
          record.nationality ||
            getNzExtra(record, "nationality", "passportNationality"),
        ],
        ["Visa Type", record.visaType || getNzExtra(record, "visaType")],
        [
          "Issue Date",
          formatNzDate(
            record.issueDate || getNzExtra(record, "issueDate", "visaStartDate")
          ),
        ],
        [
          "Valid Until",
          formatNzDate(
            record.expireDate ||
              getNzExtra(
                record,
                "validUntil",
                "nzetaExpiryDate",
                "visaExpiryDate"
              )
          ),
        ],
        [
          "Place Of Issue",
          getNzExtra(record, "issuedIn", "placeOfIssue", "visaIssuingAuthority"),
        ],
        [
          "Entry Type",
          getNzExtra(record, "visaEntryMultiplicity", "entryType", "entries"),
        ],
        ["Employer", getNzExtra(record, "employerName")],
        ["Job Title", getNzExtra(record, "jobTitle")],
      ]
    : [];

  return (
    <div className="nzs-root">
      <style>{`
        .nzs-root * { box-sizing: border-box; margin: 0; padding: 0; }
        .nzs-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #2b2b2b; background: #f4f7fa; min-height: 100vh; display: flex; flex-direction: column; }

        .nzs-header { background: #fff; border-bottom: 1px solid #ddd; padding: 0 20px; }
        .nzs-header-in { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 72px; gap: 16px; flex-wrap: wrap; padding: 10px 0; }
        .nzs-logo { display: flex; align-items: center; gap: 12px; background: none; border: none; cursor: pointer; text-align: left; font-family: inherit; }
        .nzs-logo svg { width: 50px; height: 38px; flex-shrink: 0; }
        .nzs-logo-text { font-size: 15px; font-weight: 700; line-height: 1.3; color: #1a1a1a; }
        .nzs-logo-text span { display: block; font-size: 12px; font-weight: 400; color: #555; }
        .nzs-user-bar { display: flex; align-items: center; gap: 14px; font-size: 13px; color: #333; flex-wrap: wrap; }
        .nzs-logout { padding: 7px 16px; font-size: 13px; font-weight: 600; border-radius: 4px; border: none; background: #c0392b; color: #fff; cursor: pointer; }
        .nzs-logout:hover { background: #a93226; }

        .nzs-nav { background: #005b99; padding: 0 20px; }
        .nzs-nav-in { max-width: 1140px; margin: 0 auto; display: flex; gap: 0; }
        .nzs-nav button { color: #fff; background: none; border: none; border-bottom: 3px solid transparent; padding: 12px 18px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit; }
        .nzs-nav button.active { border-bottom-color: #fff; background: rgba(255,255,255,.08); }

        .nzs-breadcrumb { max-width: 1140px; width: 100%; margin: 0 auto; padding: 14px 20px; font-size: 13px; color: #555; }
        .nzs-breadcrumb button { color: #005b99; background: none; border: none; cursor: pointer; font-size: 13px; font-family: inherit; }
        .nzs-breadcrumb button:hover { text-decoration: underline; }

        .nzs-wrap { max-width: 900px; width: 100%; margin: 0 auto; padding: 20px 20px 60px; flex: 1; }
        .nzs-scard { background: #fff; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,.06); padding: 28px; border: 1px solid #e2e6ea; margin-bottom: 24px; }
        .nzs-scard h2 { font-size: 18px; font-weight: 700; color: #1a3a5c; margin-bottom: 6px; }
        .nzs-scard p { font-size: 14px; color: #555; margin-bottom: 18px; line-height: 1.6; }
        .nzs-form { display: flex; gap: 10px; align-items: stretch; }
        .nzs-form input { flex: 1; padding: 12px 14px; border: 1px solid #c5cdd8; border-radius: 5px; font-size: 14px; outline: none; color: #1a1a1a; background: #fff; }
        .nzs-form input:focus { border-color: #005b99; box-shadow: 0 0 0 3px rgba(0,91,153,.12); }
        .nzs-form button { padding: 12px 24px; background: #005b99; color: #fff; border: none; border-radius: 5px; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; }
        .nzs-form button:hover { background: #004a80; }
        .nzs-form button:disabled { opacity: 0.65; }

        .nzs-err { padding: 12px 16px; border-radius: 5px; font-size: 14px; margin-bottom: 20px; background: #fdecea; border: 1px solid #f4c7c3; color: #b42318; }

        .nzs-rcard { background: #fff; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,.06); border: 1px solid #e2e6ea; overflow: hidden; }
        .nzs-banner { text-align: center; padding: 26px 20px 16px; border-bottom: 1px solid #e2e6ea; background: linear-gradient(180deg, #f0f8f0 0%, #fff 100%); }
        .nzs-ok-icon { width: 64px; height: 64px; border-radius: 50%; background: #00843d; color: #fff; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto 12px; box-shadow: 0 6px 16px rgba(0,132,61,.25); }
        .nzs-banner h2 { font-size: 22px; font-weight: 700; color: #00843d; }

        .nzs-rhead { display: flex; align-items: center; justify-content: space-between; padding: 14px 22px; border-bottom: 1px solid #e2e6ea; background: #fafbfc; flex-wrap: wrap; gap: 10px; }
        .nzs-badge { display: inline-flex; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em; }
        .nz-status-approved { background: #e6f4ea; color: #1e7e34; border: 1px solid #b7e1c8; }
        .nz-status-pending { background: #f5f5f5; color: #555; border: 1px solid #ddd; }
        .nz-status-rejected { background: #fdecea; color: #b42318; border: 1px solid #f4c7c3; }
        .nzs-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .nzs-btn { padding: 8px 15px; border-radius: 5px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid #cbd5e1; background: #fff; color: #1a1a1a; }
        .nzs-btn-primary { background: #005b99; border-color: #005b99; color: #fff; }

        .nzs-body { display: flex; flex-wrap: wrap; }
        .nzs-photo-col { width: 200px; padding: 22px; border-right: 1px solid #e2e6ea; background: #fafbfc; display: flex; align-items: flex-start; justify-content: center; }
        .nzs-photo-frame { width: 100%; aspect-ratio: 3/4; border-radius: 8px; border: 1px solid #ddd; overflow: hidden; background: #f0f2f5; }
        .nzs-photo-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .nzs-details { flex: 1; padding: 22px 24px; min-width: 240px; }
        .nzs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; }
        .nzs-item { border-bottom: 1px dashed #e8eaed; padding: 8px 0 10px; }
        .nzs-lbl { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #7a8599; letter-spacing: .04em; margin-bottom: 3px; }
        .nzs-val { display: block; font-size: 14px; font-weight: 600; color: #1a1a1a; overflow-wrap: anywhere; line-height: 1.4; }

        .nzs-qr { text-align: center; padding: 20px; border-top: 1px solid #e2e6ea; background: #fafbfc; }
        .nzs-qr img { width: 120px; height: 120px; padding: 4px; background: #fff; }
        .nzs-qr p { margin-top: 8px; font-size: 12px; color: #888; }

        .nzs-footer { background: #082a3e; padding: 20px; text-align: center; margin-top: auto; color: #7aa8cc; font-size: 12px; }

        @media (max-width: 700px) {
          .nzs-form { flex-direction: column; }
          .nzs-photo-col { width: 100%; border-right: none; border-bottom: 1px solid #e2e6ea; }
          .nzs-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <header className="nzs-header">
        <div className="nzs-header-in">
          <button type="button" className="nzs-logo" onClick={() => setMode("landing")}>
            <svg viewBox="0 0 60 45" xmlns="http://www.w3.org/2000/svg">
              <rect width="60" height="45" fill="#00247d" />
              <g fill="#cc142b">
                <polygon points="37,11 38.5,16 43.5,16 39.5,19 41,24 37,21 33,24 34.5,19 30.5,16 35.5,16" />
                <polygon points="47,18 48,21 51,21 48.5,23 49.5,26 47,24 44.5,26 45.5,23 43,21 46,21" />
                <polygon points="47,6 48,9 51,9 48.5,11 49.5,14 47,12 44.5,14 45.5,11 43,9 46,9" />
                <polygon points="43,30 44,33 47,33 44.5,35 45.5,38 43,36 40.5,38 41.5,35 39,33 42,33" />
              </g>
            </svg>
            <div className="nzs-logo-text">
              NEW ZEALAND GOVERNMENT
              <span>Immigration New Zealand</span>
            </div>
          </button>
          <div className="nzs-user-bar">
            <span>
              Logged in as <strong>{user.name}</strong>
            </span>
            <button type="button" className="nzs-logout" onClick={() => void handleLogout()}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="nzs-nav">
        <div className="nzs-nav-in">
          <button type="button" onClick={() => setMode("landing")}>
            Home
          </button>
          <button type="button" className="active">
            Visa Verification
          </button>
        </div>
      </nav>

      <div className="nzs-breadcrumb">
        <button type="button" onClick={() => setMode("landing")}>Home</button>
        {" › "}
        <span>Visa Verification Service</span>
        {" › "}
        <span>Check a visa</span>
      </div>

      <div className="nzs-wrap">
        {searched && !loading && errorMessage && (
          <div className="nzs-err">{errorMessage}</div>
        )}

        {!record ? (
          <section className="nzs-scard">
            <h2>Check a visa</h2>
            <p>
              Enter the Passport Number, Visa Number, or Reference Number to retrieve official verification details.
              The details must be entered exactly as they appear in the current visa.
            </p>
            <form
              className="nzs-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!keyword.trim()) return;
                void runSearch({ q: keyword.trim() });
              }}
            >
              <input
                type="text"
                placeholder="Enter Passport Number, Visa Number, or Reference Number"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Verifying..." : "Verify"}
              </button>
            </form>
          </section>
        ) : (
          <section className="nzs-rcard">
            <div className="nzs-banner">
              <div className="nzs-ok-icon">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 7 10 17l-6-6"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2>Visa Verified</h2>
            </div>

            <div className="nzs-rhead">
              <span className={`nzs-badge ${statusMeta.cls}`}>
                {statusMeta.label}
              </span>
              <div className="nzs-actions">
                <button
                  type="button"
                  className="nzs-btn nzs-btn-primary"
                  onClick={() => setMode("docs")}
                >
                  View Full 4-Page e-Visa
                </button>
                <button
                  type="button"
                  className="nzs-btn"
                  onClick={() => {
                    setRecord(null);
                    setSearched(false);
                    setErrorMessage("");
                  }}
                >
                  Check Another Visa
                </button>
              </div>
            </div>

            <div className="nzs-body">
              {photoUrl ? (
                <div className="nzs-photo-col">
                  <div className="nzs-photo-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl} alt="Applicant Photo" />
                  </div>
                </div>
              ) : null}

              <div className="nzs-details">
                <div className="nzs-grid">
                  {fields
                    .filter(([, val]) => hasValue(val))
                    .map(([lbl, val]) => (
                      <div key={lbl} className="nzs-item">
                        <span className="nzs-lbl">{lbl}</span>
                        <span className="nzs-val">{val}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {qrUrl && (
              <div className="nzs-qr">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt="Verification QR Code" />
                <p>Scan to view this visa holder data</p>
              </div>
            )}
          </section>
        )}
      </div>

      <footer className="nzs-footer">
        Te Kāwanatanga o Aotearoa &mdash; New Zealand Government &middot; Crown copyright &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export function NewZealandVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <NewZealandVerifyInner {...props} />
    </Suspense>
  );
}
