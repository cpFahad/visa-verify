"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  visaNumber?: string;
  fullName?: string;
  passportNumber?: string;
  nationality?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  extraData?: Record<string, unknown>;
}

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

function CertificateVerifyInner({ categorySlug = "accreditation-certificate" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "check">("home");
  const [passport, setPassport] = useState("");
  const [certId, setCertId] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { passport?: string; certId?: string }) {
    setView("check");
    setLoading(true);
    setSearched(true);
    setError("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.passport && params.certId) {
        qs.set("passport", params.passport);
        qs.set("visa", params.certId);
      } else if (params.passport) {
        qs.set("q", params.passport);
      } else if (params.certId) {
        qs.set("q", params.certId);
      }
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setError("No certificate found matching the provided details. Please check and try again.");
        return;
      }
      setRecord(data.record);
    } catch {
      setError("Server error while verifying certificate.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const p = (searchParams.get("passport") || "").trim();
    const cid = (searchParams.get("id") || searchParams.get("certificate_id") || "").trim();
    if (p || cid) {
      setPassport(p);
      setCertId(cid);
      runSearch({ passport: p, certId: cid });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fullName = record ? pick(record, ["fullName"], ["full_name"]) : "";
  const title = record ? pick(record, [], ["title"]) : "";
  const passportNo = record ? pick(record, ["passportNumber"], ["passport_number"]) : "";
  const certNo = record ? pick(record, ["visaNumber"], ["certificate_number"]) : "";
  const nationality = record ? pick(record, ["nationality"], ["nationality"]) : "";
  const profession = record ? pick(record, [], ["profession"]) : "";
  const dob = record ? pick(record, [], ["date_of_birth"]) : "";
  const issueDate = record ? pick(record, ["issueDate"], ["issue_date"]) : "";
  const expiryDate = record ? pick(record, ["expireDate"], ["expiry_date"]) : "";
  const issuingAuth = record ? pick(record, [], ["issuing_authority"]) : "";
  const status = record ? pick(record, ["status"], ["status"]) || "Active" : "Active";

  return (
    <div className="pacc-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .pacc-root { --primary: #005a8b; --primary-dark: #003f61; font-family: 'Inter', 'Segoe UI', sans-serif; color: #333; background: #f5f7fa; min-height: 100vh; display: flex; flex-direction: column; }
        .pacc-root * { box-sizing: border-box; }
        .pacc-navbar { background: #216a6f; width: 100%; z-index: 10; }
        .pacc-nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
        .pacc-logo img { height: 52px; width: auto; display: block; padding: 6px 0; }
        .pacc-links { display: flex; align-items: center; flex-wrap: wrap; margin-left: 16px; }
        .pacc-links a { color: #fff; text-decoration: none; padding: 16px 20px; font-size: 14px; font-weight: 600; cursor: pointer; border-bottom: 3px solid transparent; }
        .pacc-links a.active { border-bottom-color: #fff; }
        .pacc-hero { background: url('/images/certificate/hero.png') center/cover no-repeat; color: #fff; padding: 140px 24px 120px; }
        .pacc-hero-inner { max-width: 1000px; margin: 0 auto; }
        .pacc-hero h1 { font-size: 48px; font-weight: 800; margin: 0 0 16px; letter-spacing: -1px; }
        .pacc-hero p { font-size: 17px; line-height: 1.7; max-width: 640px; margin: 0 0 28px; }
        .pacc-hero-btn { display: inline-block; background: #fff; color: var(--primary); padding: 14px 36px; border-radius: 30px; font-weight: 700; font-size: 15px; border: none; cursor: pointer; box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
        .pacc-search-wrap { max-width: 700px; width: 100%; margin: 60px auto; padding: 0 20px; }
        .pacc-search-card { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 32px 28px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
        .pacc-form-row { display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
        .pacc-fg { flex: 1; min-width: 220px; }
        .pacc-fg label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
        .pacc-fg input { width: 100%; padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 15px; color: #000; background: #fff; }
        .pacc-btn { padding: 13px 48px; background: var(--primary); color: #fff; border: none; border-radius: 30px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .pacc-cert-wrap { max-width: 840px; width: 100%; margin: 50px auto; padding: 0 20px; }
        .pacc-card { background: #fff; border: 1px solid #e0e0e0; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.12); padding: 32px; }
        .pacc-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .pacc-item { background: #f8fafc; padding: 14px 18px; border-radius: 8px; border: 1px solid #edf2f7; }
        .pacc-footer { border-top: 1px solid #cbd5e1; background: #f5f7fa; padding: 40px 20px 24px; margin-top: auto; }
        @media (max-width: 768px) {
          .pacc-hero h1 { font-size: 32px; }
          .pacc-hero { padding: 90px 20px 80px; }
          .pacc-grid { grid-template-columns: 1fr; }
        }
        @media print { .pacc-navbar, .pacc-footer, .pacc-no-print { display: none !important; } }
      `}</style>

      <nav className="pacc-navbar">
        <div className="pacc-nav-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="pacc-logo"><img src="/images/certificate/logo.png" alt="PACC Logo" /></div>
          <div className="pacc-links">
            <a className={view === "home" ? "active" : ""} onClick={() => { setView("home"); setRecord(null); setError(""); }}>Home</a>
            <a className={view === "check" ? "active" : ""} onClick={() => setView("check")}>Certificate Verification</a>
            <a href="#result" onClick={(e) => { e.preventDefault(); setView("check"); }}>Applicant Result</a>
            <a href="#assessors" onClick={(e) => e.preventDefault()}>Assessors</a>
          </div>
        </div>
      </nav>

      <div style={{ flex: 1 }}>
        {view === "home" ? (
          <section className="pacc-hero">
            <div className="pacc-hero-inner">
              <h1>Skills Verification Program</h1>
              <p>The Skills Verification Program aims at verifying that professional workers possess the qualifications and skills required to perform their jobs in Saudi Arabia, which contributes to raising the quality of skill level in the labor market and raising productivity.</p>
              <button type="button" onClick={() => setView("check")} className="pacc-hero-btn">Join the program</button>
            </div>
          </section>
        ) : !record ? (
          <div className="pacc-search-wrap">
            <div className="pacc-search-card">
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "var(--primary-dark)", textAlign: "center", margin: "0 0 8px" }}>Verify Your Certificate</h2>
              <p style={{ fontSize: 14, color: "#555", textAlign: "center", margin: "0 0 24px" }}>Enter your Passport Number and/or Certificate ID to verify the validity of your certificate.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!passport.trim() && !certId.trim()) return;
                  runSearch({ passport: passport.trim(), certId: certId.trim() });
                }}
              >
                <div className="pacc-form-row">
                  <div className="pacc-fg">
                    <label htmlFor="pacc-pp">Passport Number</label>
                    <input id="pacc-pp" type="text" value={passport} onChange={(e) => setPassport(e.target.value)} placeholder="Enter Passport Number" />
                  </div>
                  <div className="pacc-fg">
                    <label htmlFor="pacc-cid">Certificate ID</label>
                    <input id="pacc-cid" type="text" value={certId} onChange={(e) => setCertId(e.target.value)} placeholder="Enter Certificate ID" />
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <button type="submit" disabled={loading} className="pacc-btn">{loading ? "Verifying..." : "Verify Certificate"}</button>
                </div>
              </form>
              {searched && error && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "12px 18px", borderRadius: 6, fontSize: 14, textAlign: "center", marginTop: 16 }}>
                  {error}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="pacc-cert-wrap">
            <div className="pacc-no-print" style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ display: "inline-block", background: "#d1fae5", color: "#065f46", fontSize: 13, fontWeight: 600, padding: "6px 18px", borderRadius: 20, marginBottom: 10 }}>✓ Verified Certificate</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, color: "var(--primary-dark)", margin: "0 0 6px" }}>Certificate Validity Verification</h2>
              <p style={{ fontSize: 14, color: "#555", margin: "0 0 18px" }}>This service offers PACC&apos;s users and visitors the possibility to verify the validity of certificates.</p>
              <button type="button" onClick={() => { setRecord(null); setSearched(false); }} style={{ padding: "10px 24px", borderRadius: 6, border: "none", background: "#5f6368", color: "#fff", fontWeight: 600, cursor: "pointer", marginRight: 10 }}>New Search</button>
              <button type="button" onClick={() => window.print()} style={{ padding: "10px 24px", borderRadius: 6, border: "none", background: "var(--primary)", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Print</button>
            </div>
            <div className="pacc-card">
              <div style={{ paddingBottom: 20, borderBottom: "2px solid #f5f7fa", marginBottom: 24 }}>
                <h3 style={{ fontSize: 22, fontWeight: 700, color: "var(--primary-dark)", margin: "0 0 8px" }}>{title ? `${title} ` : ""}{fullName}</h3>
                <span style={{ display: "inline-block", fontSize: 12, fontWeight: 700, padding: "4px 14px", borderRadius: 20, textTransform: "uppercase", background: "#e6f4ea", color: "#137333", border: "1px solid #ceead6" }}>{status}</span>
              </div>
              <div className="pacc-grid">
                {([
                  ["Full Name", fullName],
                  ["Passport Number", passportNo],
                  ["Certificate Number", certNo],
                  ["Nationality", nationality],
                  ["Profession", profession],
                  ...(dob ? [["Date of Birth", dob] as [string, string]] : []),
                  ["Issue Date", issueDate],
                  ["Expiry Date", expiryDate],
                  ...(issuingAuth ? [["Issuing Authority", issuingAuth] as [string, string]] : []),
                ] as [string, string][])
                  .filter(([, val]) => hasValue(val))
                  .map(([lbl, val]) => (
                    <div className="pacc-item" key={lbl}>
                      <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>{lbl}</span>
                      <span style={{ display: "block", fontSize: 15, fontWeight: 600, color: "#1e293b", wordBreak: "break-word" }}>{val}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="pacc-footer">
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", gap: 18, fontSize: 12, color: "#64748b", flexWrap: "wrap" }}>
            <span>PACC Program</span><span>Knowledge Center</span><span>Support</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/certificate/image.png" alt="Takamol Logo" style={{ height: 84 }} />
        </div>
      </footer>
    </div>
  );
}

export function CertificateVerify({ categorySlug = "accreditation-certificate" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <CertificateVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
