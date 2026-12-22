"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  refNumber?: string;
  fullName?: string;
  passportNumber?: string;
  visaType?: string;
  issueDate?: string;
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

function CyprusResidenceVerifyInner({ categorySlug = "cyprus-residence" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "check">("home");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(q: string) {
    setView("check");
    setLoading(true);
    setSearched(true);
    setRecord(null);
    try {
      const res = await fetch(`/api/verify?${new URLSearchParams({ category: categorySlug, q }).toString()}`);
      const data = await res.json();
      if (res.ok && data.ok && data.record) setRecord(data.record);
    } catch {
      setRecord(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const q = (searchParams.get("code") || searchParams.get("passport") || searchParams.get("q") || "").trim();
    if (id) {
      setView("check");
      setLoading(true);
      setSearched(true);
      fetch(`/api/verify?${new URLSearchParams({ category: categorySlug, id }).toString()}`)
        .then((r) => r.json())
        .then((d) => { if (d.ok && d.record) setRecord(d.record); })
        .finally(() => setLoading(false));
    } else if (q) {
      setQuery(q);
      runSearch(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const name = record ? pick(record, ["fullName"], ["full_name"]) : "";
  const passport = record ? pick(record, ["passportNumber"], ["passport_number"]) : "";
  const mpNo = record ? pick(record, ["refNumber"], ["mp_no"]) : "";
  const company = record ? pick(record, [], ["company_name"]) : "";
  const category = record ? pick(record, ["visaType"], ["category"]) : "";
  const salary = record ? pick(record, [], ["annual_salary"]) : "";
  const issued = record ? pick(record, ["issueDate"], ["issue_date"]) : "";
  const validity = record ? pick(record, [], ["validity_period"]) : "";

  return (
    <div className="cyres-root">
      <style>{`
        .cyres-root { font-family: 'Segoe UI', Arial, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
        .cyres-root * { box-sizing: border-box; }
        .cyres-root a { text-decoration: none; color: inherit; }
        .cyres-top { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 12px 6%; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        .cyres-nav { background: #192a4b; padding: 0 6%; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .cyres-nav a { color: #cbd5e1; padding: 14px 18px; font-size: 14px; font-weight: 600; border-bottom: 3px solid transparent; cursor: pointer; }
        .cyres-nav a.active, .cyres-nav a:hover { color: #fff; background: rgba(255,255,255,0.08); border-bottom-color: #f59e0b; }
        .cyres-hero { background: linear-gradient(rgba(15,23,42,0.72), rgba(15,23,42,0.72)), url('/images/cyprus-residence/banner-bg.png') center/cover no-repeat; min-height: 440px; padding: 72px 6%; display: flex; flex-direction: column; justify-content: center; color: #fff; }
        .cyres-sec { padding: 54px 6%; text-align: center; }
        .cyres-title { font-family: Georgia, serif; font-size: 28px; font-weight: bold; color: #0f172a; margin-bottom: 10px; display: inline-block; }
        .cyres-title::after { content: ''; display: block; width: 50px; height: 3px; background: #f59e0b; margin: 8px auto 0; }
        .cyres-g3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 22px; margin-top: 32px; }
        .cyres-g4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-top: 32px; }
        .cyres-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px 20px; text-align: left; }
        .cyres-icon { width: 46px; height: 46px; background: #eff6ff; color: #1e3a8a; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 14px; }
        .cyres-proc { background: #192a4b; color: #fff; padding: 56px 6%; text-align: center; }
        .cyres-search-box { background: #fff; padding: 34px 20px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); max-width: 700px; margin: -30px auto 36px; border: 1px solid #e2e8f0; }
        .cyres-res-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
        .cyres-footer { background: #0f172a; color: #94a3b8; padding: 48px 6% 24px; font-size: 14px; margin-top: auto; }
        .cyres-fg { display: grid; grid-template-columns: 2fr 1fr 1.5fr 1fr; gap: 36px; margin-bottom: 32px; }
        @media (max-width: 768px) {
          .cyres-res-grid, .cyres-fg { grid-template-columns: 1fr; }
        }
      `}</style>

      <header className="cyres-top">
        <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setView("home")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cyprus-residence/logo.png" alt="Civil Residence Logo" style={{ width: 48, height: 48, objectFit: "contain" }} />
          <div>
            <div style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: "bold", color: "#1e293b", lineHeight: 1.2 }}>Civil Residence</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>in Cyprus</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button type="button" onClick={() => setView("check")} style={{ border: "1px solid #cbd5e1", padding: "8px 16px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, background: "#fff", cursor: "pointer" }}>Login / Register</button>
          <button type="button" onClick={() => setView("check")} style={{ background: "#1e3a8a", color: "#fff", padding: "9px 18px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, border: "none", cursor: "pointer" }}>📝 Check Status</button>
        </div>
      </header>

      <nav className="cyres-nav">
        <a className={view === "home" ? "active" : ""} onClick={() => setView("home")}>🏠 Home</a>
        <a onClick={() => setView("home")}>ℹ About Us</a>
        <a onClick={() => setView("home")}>❓ Help Center</a>
        <a onClick={() => setView("home")}>💼 Work Permit</a>
        <a className={view === "check" ? "active" : ""} onClick={() => setView("check")}>👁 Check Status</a>
      </nav>

      {view === "home" ? (
        <>
          <section className="cyres-hero">
            <div style={{ maxWidth: 750 }}>
              <h1 style={{ fontFamily: "Georgia, serif", fontSize: 38, fontWeight: "bold", lineHeight: 1.25, margin: "0 0 18px" }}>Welcome to Civil Residence in Cyprus Portal</h1>
              <p style={{ fontSize: 16, color: "#e2e8f0", marginBottom: 28 }}>This online portal provides information and status verification services for civil residence applications in Cyprus.</p>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <button type="button" onClick={() => setView("check")} style={{ background: "#eab308", color: "#0f172a", padding: "12px 24px", borderRadius: 6, fontWeight: 700, border: "none", cursor: "pointer" }}>👁 CHECK RESIDENCE STATUS</button>
                <button type="button" onClick={() => setView("check")} style={{ border: "2px solid #eab308", color: "#fff", padding: "10px 22px", borderRadius: 6, fontWeight: 700, background: "rgba(0,0,0,0.2)", cursor: "pointer" }}>Apply for Civil Residence</button>
              </div>
            </div>
          </section>

          <section className="cyres-sec">
            <h2 className="cyres-title">Online Services</h2>
            <div className="cyres-g3">
              {[
                ["👁","Residence Permit Status Check","Track your application status online with your passport or tracking code."],
                ["💼","Work Permit Information","Employment authorization details and requirements for foreign workers."],
                ["📰","Immigration Guidelines","Policies and regulations overview for residing legally in Cyprus."],
                ["📄","Required Documents","Complete document checklist for temporary and permanent residency."],
                ["📝","Application Procedures","Step-by-step application guide for new applicants and renewals."],
                ["⏰","Processing Time","Estimated processing durations and status tracking timelines."],
              ].map(([ic, t, d]) => (
                <div className="cyres-card" key={t}>
                  <div className="cyres-icon">{ic}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>{t}</h3>
                  <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="cyres-proc">
            <h2 className="cyres-title" style={{ color: "#fff" }}>Application Process</h2>
            <div className="cyres-g4" style={{ textAlign: "left" }}>
              {[
                ["01","Submit Required Documents","Gather and submit all necessary documentation."],
                ["02","Application Review","Review by immigration authority for eligibility."],
                ["03","Approval or Verification","Additional verification may be requested."],
                ["04","Residence Permit Issuance","Permit issued and ready for collection."],
              ].map(([n, t, d]) => (
                <div key={n} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 24 }}>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 34, fontWeight: "bold", color: "#f59e0b", marginBottom: 8 }}>{n}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{t}</div>
                  <p style={{ fontSize: 13.5, color: "#94a3b8", margin: 0 }}>{d}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div style={{ flex: 1 }}>
          <div style={{ background: "#192a4b", color: "#fff", padding: "50px 20px 60px", textAlign: "center" }}>
            <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, margin: "0 0 10px" }}>Check Application Status</h1>
            <p style={{ color: "#cbd5e1", fontSize: 15, margin: 0 }}>Enter your 9-digit tracking code or Passport Number to check your application status</p>
          </div>

          <div style={{ padding: "0 20px" }}>
            <div className="cyres-search-box">
              <form onSubmit={(e) => { e.preventDefault(); if (query.trim()) runSearch(query.trim()); }} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter tracking code or Passport Number..." required style={{ flex: 1, minWidth: 200, padding: "12px 18px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 15, color: "#000", background: "#fff" }} />
                <button type="submit" disabled={loading} style={{ background: "#475569", color: "#fff", border: "none", padding: "12px 24px", borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: "pointer" }}>{loading ? "Searching..." : "👁 Search"}</button>
              </form>
            </div>
          </div>

          <div style={{ maxWidth: 750, margin: "0 auto 50px", padding: "0 20px" }}>
            {searched && !loading && record ? (
              <div style={{ background: "#fff", border: "1px solid #cbd5e1", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ background: "#dcfce7", color: "#15803d", padding: "16px 24px", borderBottom: "1px solid #bbf7d0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>✔ STATUS: APPROVED &amp; VALID RESIDENCE PERMIT</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>REPUBLIC OF CYPRUS</div>
                </div>
                <div style={{ padding: 24 }}>
                  <div className="cyres-res-grid">
                    {([
                      ["Full Name", name],
                      ["Passport Number", passport],
                      ["M.P. Number", mpNo],
                      ["Employer / Company", company],
                      ["Employee Category", category],
                      ["Annual Salary", salary],
                      ["Issue Date", issued],
                      ["Validity Period", validity],
                    ] as [string, string][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <div key={lbl}>
                          <div style={{ color: "#64748b", fontWeight: 600, fontSize: 12.5, textTransform: "uppercase" }}>{lbl}</div>
                          <div style={{ color: "#0f172a", fontWeight: 700, fontSize: 15 }}>{val}</div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : searched && !loading ? (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: 24, borderRadius: 10, textAlign: "center", fontWeight: 600 }}>
                ⚠ No residence permit record found matching &quot;{query}&quot;. Please verify your passport number or tracking code.
              </div>
            ) : null}
          </div>
        </div>
      )}

      <footer className="cyres-footer">
        <div className="cyres-fg">
          <div>
            <div style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>REPUBLIC OF CYPRUS</div>
            <div style={{ color: "#cbd5e1", fontSize: 13 }}>Civil Registry &amp; Migration</div>
            <p style={{ marginTop: 10, fontSize: 13.5 }}>The official portal for residence permits, work authorization, and immigration services in the Republic of Cyprus.</p>
          </div>
          <div><div style={{ color: "#fff", fontWeight: 700, marginBottom: 12 }}>Quick Links</div>Work Permit<br />Check Status</div>
          <div><div style={{ color: "#fff", fontWeight: 700, marginBottom: 12 }}>Contact Information</div>Ministry of Interior, 1457 Nicosia, Cyprus<br />+357 22 804 000<br />info@civilregistry.gov.cy</div>
          <div><div style={{ color: "#fff", fontWeight: 700, marginBottom: 12 }}>Policies</div>Privacy Policy<br />Terms of Service<br />Refund Policy</div>
        </div>
        <div style={{ borderTop: "1px solid #1e293b", paddingTop: 20, textAlign: "center", fontSize: 13 }}>
          &copy; 2026 Republic of Cyprus. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export function CyprusResidenceVerify({ categorySlug = "cyprus-residence" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <CyprusResidenceVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
