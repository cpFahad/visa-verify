"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  fullName?: string;
  passportNumber?: string;
  nationality?: string;
  issueDate?: string;
  refNumber?: string;
  extraData?: Record<string, unknown>;
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function pick(rec: VerifyRecord, keys: string[], extraKeys: string[] = []): string {
  const ex = rec.extraData || {};
  for (const k of extraKeys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  for (const k of keys) {
    const val = (rec as unknown as Record<string, unknown>)[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function fmtDate(val?: string, mode: "comma" | "upper" | "iso" = "iso"): string {
  const s = (val || "").trim();
  if (!s) return "";
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return s;
  if (mode === "iso") return `${m[1]}-${m[2]}-${m[3]}`;
  const mon = MONTHS[Number(m[2]) - 1] || m[2];
  return mode === "comma" ? `${m[3]}, ${mon} ${m[1]}` : `${m[3]} ${mon.toUpperCase()} ${m[1]}`;
}

const FAQS = [
  ["What is an Employment Contract?", "An Employment Contract is a written agreement between an employer and an employee that outlines the terms of employment, including compensation, job duties, working hours, benefits, and workplace policies."],
  ["Who should use an Employment Contract?", "Employers extending job offers to new employees or updating terms for existing staff should use an official Employment Contract to ensure legal compliance and clear expectations."],
  ["Do I need to have an Employment Contract?", "Yes, in Australia, having a formal employment agreement ensures that minimum employment standards, salary terms, and workplace entitlements are legally binding and enforceable."],
  ["Types of Employment Contracts", "Common types include Full-Time Permanent, Part-Time Permanent, Fixed-Term Contract, and Casual Employment contracts."],
  ["What should an Employment Contract include?", "It should detail job position, salary/rate, start date, probation period, work hours, benefits, notice of termination, and confidentiality conditions."],
  ["What are the laws for Employment Contracts in Australia?", "Employment contracts in Australia must adhere to Fair Work Commission standards and National Employment Standards (NES)."],
  ["Modifying, breaching, and terminating Employment Contracts", "Contracts can be modified by mutual written agreement. Termination must abide by statutory notice periods and severance guidelines."],
];

function AustraliaRtsVerifyInner({ categorySlug = "australia-3" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "error" | "verified">("home");
  const [activeOpt, setActiveOpt] = useState(0);
  const [openAcc, setOpenAcc] = useState<number[]>([0]);
  const [jobRef, setJobRef] = useState("");
  const [passport, setPassport] = useState("");
  const [navSearch, setNavSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runVerify(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      if (params.passport) qs.set("passport", params.passport);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMsg("No valid employment contract or job letter found matching your criteria. Please verify the Job Reference Number and Passport Number.");
        setView("error");
        return;
      }
      setRecord(data.record);
      setView("verified");
    } catch {
      setErrorMsg("Verification search error. Please try again.");
      setView("error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const jr = (searchParams.get("job_reference_no") || searchParams.get("query") || searchParams.get("q") || "").trim();
    const pp = (searchParams.get("passport_number") || searchParams.get("passport") || "").trim();
    if (id || jr || pp) {
      setJobRef(jr);
      setPassport(pp);
      runVerify({ id, q: jr, passport: pp });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("home");
    setErrorMsg("");
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  function handleVerifyForm(e: React.FormEvent) {
    e.preventDefault();
    const jr = jobRef.trim();
    const pp = passport.trim();
    if (!jr && !pp) return;
    runVerify({ q: jr, passport: pp });
  }

  const rJobRef = record ? pick(record, ["refNumber"], ["job_reference_no"]) : "";
  const rIssueDate = record ? fmtDate(pick(record, ["issueDate"], ["issue_date"]), "comma") : "";
  const rName = record ? pick(record, ["fullName"], ["name"]).toUpperCase() : "";
  const rNationality = record ? pick(record, ["nationality"], ["nationality"]) : "";
  const rPassport = record ? pick(record, ["passportNumber"], ["passport_number"]).toUpperCase() : "";
  const rSalary = record ? pick(record, [], ["salary"]) : "";
  const rStartDate = record ? fmtDate(pick(record, [], ["start_date"]), "upper") : "";
  const rProbation = record ? pick(record, [], ["probation_period"]) : "";
  const rHrName = record ? pick(record, [], ["hr_name"]).toUpperCase() : "";
  const rWorkLoc = record ? pick(record, [], ["work_location"]) : "";
  const rCompany = record ? pick(record, [], ["company_name"]) || "AUSTRALIA RTS COMPANY LTD" : "";
  const rAddress = record ? pick(record, [], ["company_address"]) : "";
  const rWebsite = record ? pick(record, [], ["website"]) : "";
  const rAcceptance = record ? fmtDate(pick(record, [], ["acceptance_date"]), "iso") : "";

  const qrData = encodeURIComponent(`JobRef: ${rJobRef} | Name: ${rName} | Passport: ${rPassport} | IssueDate: ${rIssueDate}`);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${qrData}`;

  return (
    <div className="ld-root">
      <style>{`
        .ld-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #2d3748; background: #fff; line-height: 1.5; min-height: 100vh; }
        .ld-root * { box-sizing: border-box; }
        .ld-root a { color: inherit; text-decoration: none; }
        .ld-top-header { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 10px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .ld-logo-wrap { display: flex; align-items: center; gap: 6px; font-size: 28px; font-weight: 800; color: #2b2d38; font-family: Georgia, serif; letter-spacing: -0.5px; cursor: pointer; }
        .ld-logo-sub { font-size: 11px; color: #64748b; font-weight: 600; margin-top: 1px; font-family: Arial, sans-serif; }
        .ld-top-right { display: flex; align-items: center; gap: 20px; font-size: 14px; font-weight: 600; color: #475569; flex-wrap: wrap; }
        .ld-flag { width: 22px; height: 14px; border: 1px solid #cbd5e1; display: inline-block; background: url('https://flagcdn.com/w40/au.png') center/cover no-repeat; border-radius: 2px; }
        .ld-sub-nav { background: #343744; color: #fff; padding: 8px 24px; display: flex; align-items: center; justify-content: space-between; min-height: 48px; flex-wrap: wrap; gap: 12px; }
        .ld-nav-cats { display: flex; align-items: center; gap: 24px; font-size: 15px; font-weight: 600; flex-wrap: wrap; }
        .ld-nav-search { display: flex; align-items: center; gap: 8px; }
        .ld-nav-search input { padding: 6px 12px; border-radius: 4px; border: 1px solid #fff; background: #fff; color: #1e293b; font-size: 14px; width: 220px; }
        .ld-btn-go { background: transparent; color: #fff; border: 1px solid #fff; padding: 6px 14px; border-radius: 4px; font-weight: 700; font-size: 13px; cursor: pointer; }
        .ld-hero { background: #464c58; color: #fff; text-align: center; padding: 45px 20px 65px; }
        .ld-hero h1 { font-size: 38px; font-weight: 700; margin: 0 0 25px 0; font-family: Georgia, serif; }
        .ld-hero-feats { display: flex; justify-content: center; gap: 36px; max-width: 900px; margin: 0 auto; font-size: 15px; font-weight: 600; flex-wrap: wrap; }
        .ld-form-container { max-width: 840px; margin: -35px auto 40px; padding: 0 20px; }
        .ld-form-card { background: #fff; border-radius: 8px; padding: 35px 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.12); border: 1px solid #e2e8f0; }
        .ld-form-card h2 { font-size: 22px; font-weight: 700; color: #2d3748; margin: 0 0 20px 0; }
        .ld-opt-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 25px; }
        .ld-opt-btn { border: 1px solid #cbd5e1; border-radius: 6px; padding: 16px 10px; text-align: center; cursor: pointer; background: #f8fafc; font-size: 13px; font-weight: 600; color: #475569; }
        .ld-opt-btn.active, .ld-opt-btn:hover { border-color: #38a169; background: #f0fdf4; color: #166534; box-shadow: 0 0 0 2px rgba(56,161,105,0.2); }
        .ld-input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .ld-field label { display: block; font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 6px; }
        .ld-field input { width: 100%; padding: 12px 14px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; color: #000; background: #fff; }
        .ld-btn-green { background: #48bb78; color: #fff; border: none; padding: 14px 28px; border-radius: 6px; font-weight: 800; font-size: 15px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.5px; }
        .ld-btn-green:hover { background: #38a169; }
        .ld-stats { max-width: 900px; margin: 40px auto 50px; display: flex; justify-content: space-around; align-items: center; text-align: center; color: #475569; flex-wrap: wrap; gap: 16px; padding: 0 20px; }
        .ld-stat-num { font-size: 36px; font-weight: 900; color: #2d3748; line-height: 1; }
        .ld-featured { background: #3a3f4b; color: #94a3b8; padding: 24px 20px; text-align: center; }
        .ld-featured-logos { display: flex; justify-content: center; align-items: center; gap: 40px; font-size: 20px; font-weight: 800; font-family: Georgia, serif; color: #fff; opacity: 0.85; flex-wrap: wrap; }
        .ld-body { max-width: 1140px; margin: 40px auto; padding: 0 20px; display: grid; grid-template-columns: 1fr 340px; gap: 40px; }
        .ld-acc { border-bottom: 1px solid #e2e8f0; }
        .ld-acc-h { padding: 16px 0; font-size: 17px; font-weight: 700; color: #1e293b; cursor: pointer; display: flex; justify-content: space-between; align-items: center; background: transparent; border: none; width: 100%; text-align: left; }
        .ld-acc.active .ld-acc-h { color: #0d9488; }
        .ld-acc-c { padding: 0 0 16px; font-size: 14.5px; color: #475569; line-height: 1.6; }
        .ld-side-box { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 24px; position: sticky; top: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center; }
        .ld-err-bg { background: linear-gradient(180deg, #f8fafc 0%, #edf2f7 100%); min-height: 60vh; padding: 50px 20px; display: flex; align-items: center; justify-content: center; }
        .ld-err-card { background: #fff; border: 1px solid #fee2e2; border-radius: 14px; padding: 40px; max-width: 680px; width: 100%; box-shadow: 0 20px 40px -15px rgba(220,38,38,0.08); }
        .ld-status-bar { background: #f0fdf4; border-bottom: 2px solid #22c55e; padding: 20px; text-align: center; margin-bottom: 30px; }
        .ld-badge-ok { display: inline-flex; align-items: center; gap: 8px; background: #166534; color: #fff; padding: 6px 16px; border-radius: 999px; font-weight: 800; font-size: 14px; margin-bottom: 8px; }
        .ld-doc-actions { max-width: 800px; margin: 0 auto 20px; padding: 0 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .ld-page-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; padding: 0 10px; }
        .ld-page { width: 210mm; min-height: 297mm; background: #fff; margin: 0 auto 30px; padding: 12mm 15mm 15mm; border: 1px solid #111; box-shadow: 0 4px 15px rgba(0,0,0,0.12); font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.45; color: #000; }
        .ld-ht { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        .ld-ht td { vertical-align: middle; }
        .ld-check-list { list-style: none; padding-left: 0; margin: 0 0 15px; }
        .ld-check-list li { position: relative; padding-left: 24px; margin-bottom: 8px; font-size: 11.5px; }
        .ld-check-list li::before { content: "🗹"; position: absolute; left: 0; top: 0; font-size: 13px; }
        .ld-footer { background: #f4f5f7; border-top: 1px solid #e2e8f0; margin-top: 50px; color: #475569; font-size: 14px; }
        .ld-footer-top { max-width: 1200px; margin: 0 auto; padding: 40px 24px; display: grid; grid-template-columns: 1.2fr 1fr 1fr 1.3fr; gap: 30px; }
        .ld-footer-bottom { background: #e9ecef; border-top: 1px solid #cbd5e1; padding: 20px 24px; text-align: center; font-size: 11.5px; color: #64748b; line-height: 1.6; }
        @media (max-width: 850px) {
          .ld-opt-grid { grid-template-columns: 1fr 1fr; }
          .ld-input-row, .ld-body, .ld-footer-top { grid-template-columns: 1fr; }
          .ld-form-card { padding: 24px 18px; }
        }
        @media print {
          .ld-top-header, .ld-sub-nav, .ld-footer, .ld-status-bar, .ld-doc-actions { display: none !important; }
          .ld-page-scroll { overflow: visible; padding: 0; }
          .ld-page { border: 1px solid #111; box-shadow: none; margin: 0; width: 100%; min-height: 100vh; page-break-after: always; }
          .ld-page:last-child { page-break-after: auto; }
        }
      `}</style>

      {/* HEADER */}
      <header className="ld-top-header">
        <div>
          <div className="ld-logo-wrap" onClick={resetHome}>
            <svg viewBox="0 0 60 40" width="36" height="24">
              <polygon points="12,30 25,10 40,10 27,30" fill="#8b1e3f" />
              <polygon points="0,22 8,14 18,14 10,22" fill="#cbd5e1" />
              <polygon points="5,14 13,6 23,6 15,14" fill="#cbd5e1" />
            </svg>
            <span>LawDepot<sup style={{ fontSize: 12, fontWeight: "normal" }}>®</sup></span>
          </div>
          <div className="ld-logo-sub">Providing legal solutions for over 24 years</div>
        </div>
        <div className="ld-top-right">
          <span>HELP ▾</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span className="ld-flag" /> ▾</span>
          <a href="#home" onClick={resetHome}>Create Free Account</a>
          <a href="#home" onClick={resetHome}>Sign In</a>
        </div>
      </header>

      <nav className="ld-sub-nav">
        <div className="ld-nav-cats">
          {["Estate","Real Estate","Financial","Business","Family","Sign","All"].map((c) => (
            <a key={c} href="#home" onClick={resetHome}>{c}</a>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (navSearch.trim()) runVerify({ q: navSearch.trim() });
          }}
          className="ld-nav-search"
        >
          <input type="text" value={navSearch} onChange={(e) => setNavSearch(e.target.value)} placeholder="Search this site..." required />
          <button type="submit" className="ld-btn-go">GO</button>
        </form>
      </nav>

      {loading ? (
        <div style={{ padding: 60, textAlign: "center", fontWeight: 700 }}>Verifying employment contract...</div>
      ) : view === "home" ? (
        <>
          <section className="ld-hero">
            <h1>Employment Contract &amp; Visa Verification</h1>
            <div className="ld-hero-feats">
              <span>💻 Answer a few simple questions</span>
              <span>📄 Print and download instantly</span>
              <span>⏱️ It takes just 5 minutes</span>
            </div>
          </section>

          <div className="ld-form-container">
            <div className="ld-form-card">
              <h2>What type of position is this contract for?</h2>
              <div className="ld-opt-grid">
                {[["👤","Permanent full time"],["👥","Permanent part time"],["📅","Fixed period or term"],["🤝","Other"]].map(([icon, lbl], idx) => (
                  <div key={lbl} className={`ld-opt-btn${activeOpt === idx ? " active" : ""}`} onClick={() => setActiveOpt(idx)}>
                    <span style={{ fontSize: 24, display: "block", marginBottom: 6 }}>{icon}</span>
                    {lbl}
                  </div>
                ))}
              </div>
              <form onSubmit={handleVerifyForm}>
                <div className="ld-input-row">
                  <div className="ld-field">
                    <label>Job Reference No *</label>
                    <input type="text" value={jobRef} onChange={(e) => setJobRef(e.target.value)} placeholder="e.g. 745219569" required />
                  </div>
                  <div className="ld-field">
                    <label>Passport Number *</label>
                    <input type="text" value={passport} onChange={(e) => setPassport(e.target.value)} placeholder="e.g. A05756340" required />
                  </div>
                </div>
                <button type="submit" className="ld-btn-green">Verify My Document</button>
              </form>
            </div>
          </div>

          <div className="ld-stats">
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="ld-stat-num">13</span><div style={{ fontSize: 13, textAlign: "left" }}>million+<br />New &amp; existing users</div></div>
            <div style={{ fontSize: 28, color: "#cbd5e1" }}>/</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="ld-stat-num">41</span><div style={{ fontSize: 13, textAlign: "left" }}>million+<br />Legal documents created</div></div>
            <div style={{ fontSize: 28, color: "#cbd5e1" }}>/</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="ld-stat-num">$4</span><div style={{ fontSize: 13, textAlign: "left" }}>billion+<br />USD in legal fees saved</div></div>
          </div>

          <div className="ld-featured">
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.5, marginBottom: 12, color: "#cbd5e1" }}>FEATURED IN</div>
            <div className="ld-featured-logos">
              <span>TIME</span><span>CNN</span><span>Forbes</span><span>WSJ</span><span>The New York Times</span>
            </div>
          </div>

          <div className="ld-body">
            <div>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 25, borderBottom: "1px solid #e2e8f0", paddingBottom: 15 }}>
                Last Updated 22 August 2025 | Written by LawDepot Legal Writers | Reviewed by Jeseth De Vera | Fact checked by Kyle Adam
              </div>
              {FAQS.map(([q, a], idx) => {
                const isOpen = openAcc.includes(idx);
                return (
                  <div className={`ld-acc${isOpen ? " active" : ""}`} key={q}>
                    <button type="button" className="ld-acc-h" onClick={() => setOpenAcc((p) => p.includes(idx) ? p.filter((x) => x !== idx) : [...p, idx])}>
                      <span>{q}</span><span>▾</span>
                    </button>
                    {isOpen && <div className="ld-acc-c">{a}</div>}
                  </div>
                );
              })}
            </div>
            <div>
              <div className="ld-side-box">
                <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>
                  Create your Employment Contract with our step-by-step questionnaire
                </div>
                <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="ld-btn-green" style={{ width: "100%" }}>
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </>
      ) : view === "error" ? (
        <div className="ld-err-bg">
          <div className="ld-err-card">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", padding: "5px 14px", borderRadius: 999, fontSize: 12, fontWeight: 800, marginBottom: 16 }}>
              ⚠️ RECORD NOT FOUND / UNVERIFIED
            </div>
            <h1 style={{ color: "#0f172a", fontSize: 28, fontWeight: 800, margin: "0 0 10px", fontFamily: "Georgia, serif" }}>
              Verification Record Not Found
            </h1>
            <div style={{ color: "#475569", fontSize: 14.5, marginBottom: 24, background: "#f8fafc", padding: "14px 18px", borderRadius: 8, borderLeft: "4px solid #ef4444" }}>
              {errorMsg}
            </div>
            <form onSubmit={handleVerifyForm}>
              <div className="ld-input-row">
                <div className="ld-field">
                  <label>Job Reference No *</label>
                  <input type="text" value={jobRef} onChange={(e) => setJobRef(e.target.value)} placeholder="e.g. 745219569" required />
                </div>
                <div className="ld-field">
                  <label>Passport Number *</label>
                  <input type="text" value={passport} onChange={(e) => setPassport(e.target.value)} placeholder="e.g. A05756340" required />
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button type="submit" className="ld-btn-green" style={{ flex: 1 }}>🔍 Search &amp; Verify Again</button>
                <button type="button" onClick={resetHome} style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", padding: "14px 20px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}>
                  Back to Home
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <>
          <div className="ld-status-bar">
            <div className="ld-badge-ok"><span>✔</span> VERIFIED &amp; VALID OFFICIAL DOCUMENT</div>
            <div style={{ fontSize: 15, color: "#15803d", fontWeight: 600 }}>
              This Employment Contract &amp; Job Letter for <strong>{rName}</strong> (Job Ref: <code>{rJobRef}</code>) is authentic and legally registered.
            </div>
          </div>

          <div className="ld-doc-actions">
            <div style={{ fontWeight: 700, color: "#334155", fontSize: 15 }}>Document Pages (3 of 3)</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={resetHome} style={{ background: "#64748b", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}>← Back</button>
              <button type="button" onClick={() => window.print()} style={{ background: "#1d4ed8", color: "#fff", border: "none", padding: "10px 20px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}>🖨️ Print / Download PDF</button>
            </div>
          </div>

          <div className="ld-page-scroll">
            {/* PAGE 1 */}
            <div className="ld-page">
              <table className="ld-ht"><tbody><tr>
                <td style={{ width: "25%" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/rts.jpg" alt="RTS Logo" style={{ height: 65, objectFit: "contain" }} /></td>
                <td style={{ width: "50%", textAlign: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo.png" alt="Australia Logo" style={{ height: 28, margin: "0 auto 2px", display: "block" }} />
                  <div style={{ fontSize: 17, fontWeight: 800 }}>{rCompany}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#222" }}>{rAddress}</div>
                </td>
                <td style={{ width: "25%", textAlign: "right" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo3.png" alt="Coat of Arms" style={{ height: 60, objectFit: "contain" }} /></td>
              </tr></tbody></table>

              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 12, marginBottom: 25 }}>
                <div>Job Reference No:-{rJobRef}</div>
                <div>I s s u e d a t e:- {rIssueDate}</div>
              </div>

              <div style={{ textAlign: "center", fontSize: 18, fontWeight: 800, fontStyle: "italic", marginBottom: 25, letterSpacing: 1 }}>JOB LETTER</div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 15 }}>
                <div style={{ fontSize: 12, lineHeight: 1.8, fontWeight: 700 }}>
                  <div>NAME:- {rName}</div>
                  <div style={{ marginTop: 6 }}>Nationality:- {rNationality}</div>
                  <div style={{ marginTop: 6 }}>Passport Number:- {rPassport}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl} alt="QR Code" style={{ width: 105, height: 105, display: "block" }} />
                  <span style={{ fontSize: 12, fontWeight: 800, display: "block", marginTop: 4 }}>AUS GROUPS</span>
                </div>
              </div>

              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>
                <strong>Dear Mr. / Miss / Mrs. (Name)</strong> {rName}<br />
                <strong>Congratulations!</strong> We are pleased to confirm you have been selected to work for <strong>AUS GROUPS</strong> We are delighted to make you the following job.
              </p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>
                <strong>Salary:</strong> In the event your assigned course is discontinued or cancelled, you will receive at least one month&apos;s notice or the sum of {rSalary} .Your salary will be increased, as are the salaries for all Seasonal work, in accordance with the Collective Agreement with the Company Faculty Association.
              </p>
              <p style={{ marginBottom: 14, fontSize: 11.5 }}><strong>Term appointment Start Date:</strong> {rStartDate}</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>
                <strong>Probation:</strong> Your probation period will {rProbation} from your date of joining, after which your performance will be appraised. You will be confirmed in your appointment in writing on successful completion of the said probationary period.
              </p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>
                This position reports to HR {rHrName}, Your working hours will be from 09:00 to 17:00. This is contract position. <u>in this position</u> you will work in {rWorkLoc}.
              </p>
              <p style={{ marginBottom: 8, fontSize: 11.5 }}>Benefits Information if relevant to the position:</p>
              <ul className="ld-check-list">
                <li>Employee Benefits Include: - MSP</li>
                <li>Group Insurance</li>
                <li>Short/Long Term Disability</li>
                <li>Dental Care</li>
                <li>Health care</li>
              </ul>
              <p style={{ margin: "15px 0 8px", fontSize: 11.5 }}><strong>You are requested to bring copy of following documents for verification.</strong></p>
              <ul className="ld-check-list">
                <li>One passport size photographs</li>
                <li>Qualification Certificates</li>
              </ul>
            </div>

            {/* PAGE 2 */}
            <div className="ld-page">
              <table className="ld-ht"><tbody><tr>
                <td style={{ width: "25%" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/rts.jpg" alt="RTS Logo" style={{ height: 65 }} /></td>
                <td style={{ width: "50%", textAlign: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo.png" alt="Australia Logo" style={{ height: 28, margin: "0 auto 2px", display: "block" }} />
                  <div style={{ fontSize: 17, fontWeight: 800 }}>{rCompany}</div>
                </td>
                <td style={{ width: "25%", textAlign: "right" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo3.png" alt="Coat of Arms" style={{ height: 60 }} /></td>
              </tr></tbody></table>
              {rWebsite && <div style={{ textAlign: "right", fontSize: 11, fontWeight: 700, color: "#0066cc", marginBottom: 12 }}>Website- {rWebsite}</div>}
              <ul className="ld-check-list" style={{ marginBottom: 25 }}>
                <li>Experience Certificate from previous employments</li>
                <li>Proof of residence</li>
                <li>Photocopies of your Resignation Letter as well as the Relieving Letter from your current employer</li>
                <li>Photocopy of Passport</li>
                <li>Form No 16 / Certificate of Tax deducted as well as a copy of your PAN for Income Tax documentation</li>
              </ul>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}><strong>Work Permit:</strong> As a foreign worker, it is your responsibility to obtain a temporary work permit prior to your start date of appointment at Tim Hortons. If your temporary work permit is not valid prior to your start date, then your start date will be changed to reflect the issued date of your temporary work permit.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}><strong>General Service Conditions:-</strong> As part of your employment you are expected to comply with standards of business behaviour confirming to the code of conduct guidelines contained in various polices / procedures / rules and regulations. You are expected and required to familiarize yourself with these various Guidelines / Policies / Procedures / Rules or Regulations available with the Human Resource Department, and specifically note the following:</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>You will wholly and exclusively in the time employment of the Company and are not permitted to carry on any other business, profession or employment. You will have to obtain prior written permission from the HR Head before undertaking any teaching, training or writing assignment and ensure that views expressed by you in the media / publications, if any are strictly your personal views.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>Any violation of code of conduct / acts that are a criminal offense or involve moral turpitude would invite appropriate disciplinary action including termination of employment.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>In addition to your usual duties you may be required to perform any work assigned to you by the Company / any officer of the Company where you may be posted for the time being.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>In the event you voluntarily terminate the contract of service or this appointment as the case may be within a period of One year from the joining date the company shall recover all that expresses incurred by the company towards your joining which shall include but not be limited to the relocation expenses (charges for the transportation / packing / unpacking / loading / unloading charges) for self-spouse and children or any other amount paid to you in order in facilitate you joining us.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}><strong>Transfer:-</strong> In view of organization and business needs, your services can be transferred by the Company in such capacity as the Company may from time to time determine anywhere in Canada or abroad to any one of the Company&apos;s department subsidiaries, Joint Ventures Associates etc. Consequent to such transfers, you will be governed by the terms and conditions of service as application to your category of employee in the new organization and place.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}><strong>Statement Of Facts:-</strong> Not withstanding any other terms and conditions stipulated herein if at any stage during the tenure of your service it is found that any particulars or details furnished by you are incorrect and / or this agreement of service has been obtained by misrepresentation of facts, the Company shall in addition to taking such further and other action in civil and criminal law as it may be advised have the right to</p>
            </div>

            {/* PAGE 3 */}
            <div className="ld-page">
              <table className="ld-ht"><tbody><tr>
                <td style={{ width: "25%" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/rts.jpg" alt="RTS Logo" style={{ height: 65 }} /></td>
                <td style={{ width: "50%", textAlign: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo.png" alt="Australia Logo" style={{ height: 28, margin: "0 auto 2px", display: "block" }} />
                  <div style={{ fontSize: 17, fontWeight: 800 }}>{rCompany}</div>
                </td>
                <td style={{ width: "25%", textAlign: "right" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/australiarts/logo3.png" alt="Coat of Arms" style={{ height: 60 }} /></td>
              </tr></tbody></table>
              {rWebsite && <div style={{ textAlign: "right", fontSize: 11, fontWeight: 700, color: "#0066cc", marginBottom: 12 }}>Website- {rWebsite}</div>}
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>terminate your service forthwith without giving any notice. The company reserves the right to conduct verification checks to ascertain facts if needed.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}><strong>Full Agreement:</strong> This letter constitutes the full terms of our employment offer and supersedes all other commitments either written or verbal that may have been made to you by Company. Should you accept this offer, you will be a member of the Company bargaining unit and your employment will be governed by the Collective Agreement with the Company Association, Company procedures and Company policies, noting in particular Policy #42 on Faculty Term Appointments without Review and Policy #97 on Conflict of Interest and Conflict of Commitment. The Agreement, procedures and policies may be amended from time to time and such amendments are binding upon you.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>appraisals and compliance with Company agreements and policies.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>If you are in agreement with the terms of appointment as set out in this letter, please sign the enclosed copy of the letter and return it no later than 02 Days Please keep a copy of this signed letter for your own records. This signed letter is required to facilitate your appointment and salary.</p>
              <p style={{ marginBottom: 14, textAlign: "justify", fontSize: 11.5 }}>My colleagues and I are delighted at the prospect of you joining the Department. We believe that you are an exceptional academic who will bring much to our Department. We, in turn, are confident we have a great deal to offer you in terms of collegiality and intellectual community</p>
              <div style={{ marginTop: 30, fontSize: 12 }}>Sincerely,</div>
              <div style={{ marginTop: 15 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/australiarts/sill.jpg" alt="HR Seal" style={{ height: 75, objectFit: "contain", display: "block", marginBottom: 4 }} />
                <div style={{ fontSize: 9, color: "#444", maxWidth: 550 }}>Reappointment is at the discretion of the Company and factors including availability of funds, satisfactory performance</div>
                <div style={{ fontWeight: 800, fontSize: 13, marginTop: 12 }}>{rHrName}</div>
                <div style={{ fontSize: 12, color: "#222" }}>Human Resource</div>
              </div>
              <p style={{ marginTop: 35, fontWeight: 600, fontSize: 11.5 }}>I have read and understand the terms of appointment set out in this letter and I accept the above offer of employment with the Pcl group.</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 45, paddingTop: 10 }}>
                <div style={{ textAlign: "center", width: "30%" }}>
                  <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 6, borderBottom: "1px solid #555", paddingBottom: 4 }}>{rName}</div>
                  <div style={{ fontSize: 11, color: "#333" }}>Name</div>
                </div>
                <div style={{ textAlign: "center", width: "35%" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/australiarts/rts.jpg" alt="RTS Stamp" style={{ height: 75, objectFit: "contain", margin: "0 auto", display: "block" }} />
                </div>
                <div style={{ textAlign: "center", width: "30%" }}>
                  <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 6, borderBottom: "1px solid #555", paddingBottom: 4 }}>{rAcceptance}</div>
                  <div style={{ fontSize: 11, color: "#333" }}>Date of Acceptance.</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* FOOTER */}
      <footer className="ld-footer">
        <div className="ld-footer-top">
          <div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#334155", fontFamily: "Georgia, serif" }}>LawDepot<span style={{ fontSize: 12 }}>®</span></div>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              {["f","t","in"].map((s) => (
                <span key={s} style={{ width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "#e2e8f0", color: "#334155", fontWeight: "bold" }}>{s}</span>
              ))}
            </div>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <li>Home</li><li>About</li><li>Contact</li><li>Help Center</li>
          </ul>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <li>Legal Documents</li><li>Resources</li><li>Business Solutions</li><li>Affiliate Program</li>
          </ul>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", border: "1px solid #cbd5e1", padding: "8px 12px", borderRadius: 6, fontWeight: 600, marginBottom: 14 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="ld-flag" /> Australia</span><span>▾</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <div style={{ border: "1px solid #cbd5e1", background: "#fff", padding: "4px 8px", borderRadius: 4, fontSize: 9, fontWeight: 700, color: "#15803d" }}>✔ GODADDY VERIFIED &amp; SECURED</div>
              <div style={{ background: "#0284c7", color: "#fff", padding: "4px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700 }}>BBB Rating: A+</div>
            </div>
          </div>
        </div>
        <div className="ld-footer-bottom">
          Your use of this site is subject to our Terms of Use, Disclaimer, Privacy Policy and Editorial Policy. ©2002-2026 LawDepot® (Sequiter Inc.). All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

export function AustraliaRtsVerify({ categorySlug = "australia-3" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <AustraliaRtsVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
