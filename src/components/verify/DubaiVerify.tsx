"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  fullName?: string;
  passportNumber?: string;
  nationality?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  applicantImage?: { url?: string };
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

function DubaiVerifyInner({ categorySlug = "dubai" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [page, setPage] = useState<"home" | "verify">("home");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string }) {
    setPage("verify");
    setLoading(true);
    setSearched(true);
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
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
    const q = (
      searchParams.get("keyword") ||
      searchParams.get("permit_no") ||
      searchParams.get("passport_no") ||
      searchParams.get("passport") ||
      searchParams.get("q") ||
      ""
    ).trim();
    const p = searchParams.get("page") || searchParams.get("action") || "";
    if (id || q) {
      setKeyword(q);
      runSearch({ id, q });
    } else if (p === "verify") {
      setPage("verify");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entryPermitNo = record ? pick(record, [], ["entry_permit_no"]) : "";
  const visaTitleEn = record ? pick(record, [], ["visa_title_en"]) : "";
  const visaTitleAr = record ? pick(record, [], ["visa_title_ar"]) : "";
  const issueDate = record ? pick(record, ["issueDate"], ["issue_date"]) : "";
  const issuePlace = record ? pick(record, [], ["issue_place"]) : "";
  const validUntil = record ? pick(record, ["expireDate"], ["valid_until"]) : "";
  const uidNo = record ? pick(record, [], ["uid_no"]) : "";
  const fullName = record ? pick(record, ["fullName"], ["full_name"]) : "";
  const fullNameAr = record ? pick(record, [], ["full_name_ar"]) : "";
  const nationality = record ? pick(record, ["nationality"], ["nationality"]) : "";
  const nationalityAr = record ? pick(record, [], ["nationality_ar"]) : "";
  const placeOfBirth = record ? pick(record, [], ["place_of_birth"]) : "";
  const dob = record ? pick(record, [], ["date_of_birth"]) : "";
  const passportNo = record ? pick(record, ["passportNumber"], ["passport_no", "passport_number"]) : "";
  const profession = record ? pick(record, [], ["profession"]) : "";
  const wife = record ? pick(record, [], ["accompanied_wife"]) || "None" : "None";
  const children = record ? pick(record, [], ["accompanied_children"]) || "None" : "None";
  const sponsorName = record ? pick(record, [], ["sponsor_name"]) : "";
  const sponsorAddress = record ? pick(record, [], ["sponsor_address"]) : "";
  const photoUrl = record?.applicantImage?.url || "";

  return (
    <div className="uae-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Roboto:wght@400;500;700;900&family=Inter:wght@400;500;600;700;800&display=swap');
        .uae-root { font-family: 'Inter', system-ui, sans-serif; background: #fdfbf7; color: #292524; line-height: 1.5; min-height: 100vh; display: flex; flex-direction: column; }
        .uae-root * { box-sizing: border-box; }
        .uae-root a { color: inherit; text-decoration: none; }
        .uae-top { background: #fff; border-bottom: 1px solid #f0eae1; padding: 12px 40px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        .uae-nav { background: #fff; border-bottom: 1px solid #e5e7eb; padding: 0 40px; position: sticky; top: 0; z-index: 100; }
        .uae-nav-in { max-width: 1280px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; }
        .uae-links { display: flex; list-style: none; gap: 26px; margin: 0; padding: 0; flex-wrap: wrap; align-items: center; }
        .uae-links a { display: inline-block; padding: 14px 0; color: #4b5563; font-weight: 500; font-size: 14.5px; border-bottom: 2px solid transparent; cursor: pointer; }
        .uae-links a.active { color: #b45309; border-bottom-color: #b45309; font-weight: 700; }
        .uae-verify-pill { color: #007a3d !important; font-weight: 700 !important; background: #e6f4ea; padding: 8px 18px !important; border-radius: 6px; border-bottom: none !important; }
        .uae-verify-pill.active, .uae-verify-pill:hover { background: #007a3d; color: #fff !important; }
        .uae-c { max-width: 1200px; width: 100%; margin: 0 auto; padding: 0 20px; }
        .uae-hero { background: linear-gradient(135deg, #faf6ee 0%, #fdfbf7 60%, #f5efe2 100%); padding: 54px 0 60px; position: relative; overflow: hidden; border-bottom: 1px solid #f0eae1; }
        .uae-g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .uae-g2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
        .uae-life-card { background: #fff; border: 1px solid #e7e5e4; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; cursor: pointer; }
        .uae-life-img { height: 165px; width: 100%; object-fit: cover; background: #e7e5e4; }
        .uae-search-card { background: #fff; border: 1px solid #e7e5e4; border-radius: 16px; padding: 32px; margin-bottom: 32px; border-left: 6px solid #007a3d; }
        .uae-details-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); max-width: 950px; margin: 0 auto; }
        .uae-profile { display: flex; gap: 24px; align-items: center; background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 14px; padding: 22px; margin-bottom: 24px; }
        .uae-sec-box { margin-bottom: 22px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
        .uae-sec-title { background: #f8fafc; padding: 12px 20px; font-weight: 700; font-size: 15px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; }
        .uae-dgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: #e2e8f0; }
        .uae-field { background: #fff; padding: 14px 20px; }
        .uae-field.full { grid-column: span 2; }
        .uae-footer { background: #1c1917; color: #d6d3d1; padding: 52px 0 24px; font-size: 13.5px; margin-top: auto; }
        .uae-fgrid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 28px; margin-bottom: 40px; }
        @media (max-width: 900px) {
          .uae-g3, .uae-g2, .uae-fgrid { grid-template-columns: 1fr; }
          .uae-top, .uae-nav { padding: 12px 20px; }
          .uae-profile { flex-direction: column; text-align: center; }
          .uae-dgrid { grid-template-columns: 1fr; }
          .uae-field.full { grid-column: span 1; }
        }
      `}</style>

      <header className="uae-top">
        <a href="#home" onClick={(e) => { e.preventDefault(); setPage("home"); }} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/dubai/logo.png" alt="U.AE Emblem" style={{ height: 42 }} />
          <span style={{ fontWeight: 800, fontSize: 20, color: "#1c1917" }}>U.AE</span>
          <span style={{ color: "#b45309", fontWeight: 700, fontSize: 13 }}>Beta</span>
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 14, color: "#4b5563" }}>
          <span>العربية</span>
          <button type="button" onClick={() => setPage("verify")} style={{ border: "1px solid #d1d5db", padding: "8px 16px", borderRadius: 8, fontWeight: 600, background: "#fff", cursor: "pointer" }}>
            <span style={{ color: "#007a3d" }}>🔐</span> Sign in with UAE PASS
          </button>
        </div>
      </header>

      <nav className="uae-nav">
        <div className="uae-nav-in">
          <ul className="uae-links">
            <li><a className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>Home</a></li>
            <li><a onClick={() => setPage("home")}>Services</a></li>
            <li><a onClick={() => setPage("home")}>Life in the UAE</a></li>
            <li><a onClick={() => setPage("home")}>About The UAE</a></li>
            <li><a className={`uae-verify-pill${page === "verify" ? " active" : ""}`} onClick={() => setPage("verify")}>Verify Visa</a></li>
          </ul>
          <span>🔍</span>
        </div>
      </nav>

      {page === "verify" ? (
        <>
          <section className="uae-hero">
            <div className="uae-c">
              <div style={{ color: "#92400e", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>PORTAL &gt; VERIFICATION</div>
              <h1 style={{ fontSize: 40, fontWeight: 500, color: "#854d0e", margin: "0 0 14px" }}>Track Visa And Check Validity</h1>
              <p style={{ fontSize: 16, color: "#57534e", maxWidth: 640, margin: 0 }}>
                Verify entry permit authenticity, visa status, and validity dates issued by GDRFA and ICP.
              </p>
            </div>
          </section>

          <main className="uae-c" style={{ paddingTop: 48, paddingBottom: 56, flex: 1 }}>
            <div className="uae-search-card">
              <h3 style={{ fontSize: 22, margin: "0 0 8px", fontWeight: 700 }}>Verify Visa &amp; Check Entry Permit Details</h3>
              <p style={{ fontSize: 14.5, color: "#78716c", margin: "0 0 20px" }}>Enter your <strong>Passport Number</strong> or <strong>Entry Permit Number</strong> to verify visa validity online.</p>
              <form onSubmit={(e) => { e.preventDefault(); if (keyword.trim()) runSearch({ q: keyword.trim() }); }} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Enter Passport No or Entry Permit No..." required style={{ flex: 1, minWidth: 240, padding: "14px 18px", border: "1px solid #d6d3d1", borderRadius: 8, fontSize: 15, color: "#000", background: "#fff" }} />
                <button type="submit" disabled={loading} style={{ background: "#007a3d", color: "#fff", padding: "14px 32px", borderRadius: 8, fontWeight: 700, fontSize: 15, border: "none", cursor: "pointer" }}>{loading ? "Verifying..." : "Verify Visa"}</button>
              </form>
            </div>

            {searched && !loading && record ? (
              <div className="uae-details-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 18, marginBottom: 22, borderBottom: "2px solid #f1f5f9", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0", padding: "8px 18px", borderRadius: 999, fontWeight: 700, fontSize: 14 }}>✔ VERIFIED &amp; VALID VISA</div>
                  {hasValue(entryPermitNo) && (
                    <div style={{ fontSize: 14, color: "#64748b", fontWeight: 600 }}>Entry Permit No: <strong>{entryPermitNo}</strong></div>
                  )}
                </div>

                <div className="uae-profile">
                  <div style={{ width: 125, height: 155, borderRadius: 12, overflow: "hidden", border: "3px solid #fff", background: "#e2e8f0", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {photoUrl ? <img src={photoUrl} alt="Applicant Photo" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 44 }}>👤</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    {hasValue(fullName) && <div style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{fullName}</div>}
                    {fullNameAr && <div style={{ fontSize: 18, fontWeight: 700, color: "#475569", fontFamily: "'Amiri', serif", marginBottom: 8 }}>{fullNameAr}</div>}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", fontSize: 14 }}>
                      {hasValue(passportNo) && <div><div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8" }}>PASSPORT NUMBER</div><strong>{passportNo}</strong></div>}
                      {hasValue(nationality) && <div><div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8" }}>NATIONALITY</div><strong>{nationality}</strong></div>}
                      {hasValue(visaTitleEn) && <div><div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8" }}>VISA CATEGORY</div><strong>{visaTitleEn}</strong></div>}
                    </div>
                  </div>
                </div>

                <div className="uae-sec-box">
                  <div className="uae-sec-title"><span>👤 Applicant Personal Details</span><span style={{ fontFamily: "'Amiri', serif" }}>بيانات مقدم الطلب الشخصية</span></div>
                  <div className="uae-dgrid">
                    {([
                      ["Full Name", fullName],
                      ["Passport Number", passportNo],
                      ["Nationality", `${nationality || ""}${nationalityAr ? ` (${nationalityAr})` : ""}`.trim()],
                      ["Profession", profession],
                      ["Date of Birth", dob],
                      ["Place of Birth", placeOfBirth],
                    ] as [string, string][])
                      .filter(([, v]) => hasValue(v))
                      .map(([l, v]) => (
                        <div className="uae-field" key={l}><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{l}</div><div style={{ fontSize: 15, fontWeight: 700 }}>{v}</div></div>
                      ))}
                    {hasValue(uidNo) && (
                      <div className="uae-field full"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>U.I.D. Number</div><div style={{ fontSize: 15, fontWeight: 700 }}>{uidNo}</div></div>
                    )}
                  </div>
                </div>

                <div className="uae-sec-box">
                  <div className="uae-sec-title"><span>📄 Visa &amp; Validity Information</span><span style={{ fontFamily: "'Amiri', serif" }}>بيانات التأشيرة والصلاحية</span></div>
                  <div className="uae-dgrid">
                    {hasValue(entryPermitNo) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Entry Permit Number</div><div style={{ fontSize: 15, fontWeight: 700 }}>{entryPermitNo}</div></div>}
                    <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Visa Status</div><div style={{ fontSize: 15, fontWeight: 700, color: "#15803d" }}>{pick(record, ["status"], ["status"]) || "Active & Valid"}</div></div>
                    {(hasValue(visaTitleEn) || hasValue(visaTitleAr)) && (
                      <div className="uae-field full"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Visa Title / Type</div><div style={{ fontSize: 15, fontWeight: 700 }}>{visaTitleEn}{visaTitleEn && visaTitleAr ? " / " : ""}{visaTitleAr}</div></div>
                    )}
                    {(hasValue(issueDate) || hasValue(issuePlace)) && (
                      <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Date &amp; Place of Issue</div><div style={{ fontSize: 15, fontWeight: 700 }}>{issueDate}{issuePlace ? ` (${issuePlace})` : ""}</div></div>
                    )}
                    {hasValue(validUntil) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Valid Until</div><div style={{ fontSize: 15, fontWeight: 700, color: "#007a3d" }}>{validUntil}</div></div>}
                  </div>
                </div>

                <div className="uae-sec-box">
                  <div className="uae-sec-title"><span>🏢 Sponsor Details</span><span style={{ fontFamily: "'Amiri', serif" }}>بيانات الكفيل</span></div>
                  <div className="uae-dgrid">
                    {hasValue(sponsorName) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Sponsor Name</div><div style={{ fontSize: 15, fontWeight: 700 }}>{sponsorName}</div></div>}
                    {hasValue(sponsorAddress) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Sponsor Address</div><div style={{ fontSize: 15, fontWeight: 700 }}>{sponsorAddress}</div></div>}
                    {hasValue(wife) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Accompanied Wife</div><div style={{ fontSize: 15, fontWeight: 700 }}>{wife}</div></div>}
                    {hasValue(children) && <div className="uae-field"><div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Accompanied Children</div><div style={{ fontSize: 15, fontWeight: 700 }}>{children}</div></div>}
                  </div>
                </div>
              </div>
            ) : searched && !loading ? (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 24, borderRadius: 12, textAlign: "center", fontSize: 15 }}>
                <strong>⚠️ Visa Record Not Found</strong><br />
                No matching UAE visa record was found for: <strong>{keyword}</strong>.
              </div>
            ) : null}
          </main>
        </>
      ) : (
        <>
          <section className="uae-hero">
            <div className="uae-c">
              <div style={{ color: "#92400e", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>PORTAL</div>
              <h1 style={{ fontSize: 42, fontWeight: 500, color: "#854d0e", margin: "0 0 16px" }}>Every person matters</h1>
              <p style={{ fontSize: 16, color: "#57534e", maxWidth: 600, margin: "0 0 22px" }}>The official portal of the UAE Government - a single window for all government services and information.</p>
              <a href="#verify" onClick={(e) => { e.preventDefault(); setPage("verify"); }} style={{ color: "#007a3d", fontWeight: 700, fontSize: 15 }}>Explore all ↗</a>
            </div>
          </section>

          <main className="uae-c" style={{ paddingTop: 48, paddingBottom: 56 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "#854d0e", margin: 0 }}>Life in the UAE</h2>
              <a href="#verify" onClick={(e) => { e.preventDefault(); setPage("verify"); }} style={{ color: "#007a3d", fontWeight: 700, fontSize: 14.5 }}>View all services ↗</a>
            </div>

            <div className="uae-g3" style={{ marginBottom: 48 }}>
              {[
                ["/images/dubai/footer1.png","Visas","All about entry visas, residency permits, and visa application procedures."],
                ["/images/dubai/footer2.png","Visa and Emirates ID","Essential information about Emirates ID, residency status, and identity cards."],
                ["/images/dubai/monogame.png","Education","Information about schools, universities, scholarships, and educational systems."],
                ["/images/dubai/logo2.png","Working in the UAE","Find job opportunities, employment laws, labour rights, and work permits."],
                ["/images/dubai/logo.png","Business","Starting a business, commercial licenses, investment regulations, and trade."],
                ["/images/dubai/footer1.png","Justice and law enforcement","Legal system, police services, public safety, and court procedures."],
              ].map(([img, t, d]) => (
                <div className="uae-life-card" key={t} onClick={() => setPage("verify")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={t} className="uae-life-img" style={img.includes("logo") || img.includes("monogame") ? { objectFit: "contain", padding: 18, background: "#fafafa" } : undefined} />
                  <div style={{ padding: 20 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 8px" }}>{t}</h3>
                    <p style={{ fontSize: 13.5, color: "#78716c", margin: 0 }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#854d0e", margin: "0 0 22px" }}>Most Used Services</h2>
            <div className="uae-g2">
              {[["📋","Track visa application","Check the status of your visa or entry permit application"],["🔍","Check visa validity","Verify visa issuance and expiry dates online"]].map(([ic, t, d]) => (
                <div key={t} onClick={() => setPage("verify")} style={{ background: "#fff", border: "1px solid #e7e5e4", borderRadius: 16, padding: 24, display: "flex", alignItems: "center", gap: 18, cursor: "pointer" }}>
                  <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#e6f4ea", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{ic}</div>
                  <div><div style={{ fontSize: 16, fontWeight: 700 }}>{t}</div><div style={{ fontSize: 13, color: "#78716c" }}>{d}</div></div>
                </div>
              ))}
            </div>
          </main>
        </>
      )}

      <footer className="uae-footer">
        <div className="uae-c">
          <div className="uae-fgrid">
            <div><h5 style={{ color: "#f5f5f4", margin: "0 0 12px" }}>This Platform</h5><div style={{ color: "#a8a29e", lineHeight: 2 }}>About U.AE<br />Citizen Charter<br />Resources<br />Disclaimer</div></div>
            <div><h5 style={{ color: "#f5f5f4", margin: "0 0 12px" }}>Other Websites</h5><div style={{ color: "#a8a29e", lineHeight: 2 }}>Digital Government<br />Government Data<br />Site Map</div></div>
            <div><h5 style={{ color: "#f5f5f4", margin: "0 0 12px" }}>Help And Support</h5><div style={{ color: "#a8a29e", lineHeight: 2 }}>Government Entities<br />Tawasul 171<br />FAQs<br />Contact Us</div></div>
            <div><h5 style={{ color: "#f5f5f4", margin: "0 0 12px" }}>Emergency Contacts</h5><div style={{ color: "#a8a29e", lineHeight: 2 }}>🚨 Police: 999<br />🚒 Civil Defence: 997<br />🚑 Ambulance: 998</div></div>
            <div><h5 style={{ color: "#f5f5f4", margin: "0 0 12px" }}>Follow Us On</h5><div style={{ fontSize: 20 }}>📘 📷 🐦 ▶️</div></div>
          </div>
          <div style={{ borderTop: "1px solid #292524", paddingTop: 22, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, color: "#a8a29e", fontSize: 13 }}>
            <strong style={{ color: "#fff" }}>Powered by TDRA</strong>
            <span>Privacy Policy · Copyright · Terms And Conditions · 2026 U.ae All rights reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function DubaiVerify({ categorySlug = "dubai" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <DubaiVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
