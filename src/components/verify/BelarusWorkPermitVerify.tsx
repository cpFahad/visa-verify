"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  visaNumber?: string;
  refNumber?: string;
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

const ACCORDIONS: [string, string][] = [
  ["Other visas and permits available in Belarus include", "Belarus offers business visas, temporary residence permits, permanent residence permits, and specialized technical work authorization for foreign professionals."],
  ["How Our Work Permit Verification Service Functions", "Enter your permit registration number or passport number into the verification form above. Our system verifies the authenticity against official employer registry records in Belarus."],
  ["Renewals and Extensions", "Belarusian work permits can be extended annually upon submission of an updated employment agreement by the sponsoring employer prior to permit expiration."],
  ["Work Permit Duration", "Work permits are typically issued for a duration of 1 year (12 months), with possibilities of renewal for highly skilled workers up to 2 years."],
  ["Typical Documents Required", "Valid passport copy, medical clearance certificate, clean police record certificate, educational diplomas, and officially stamped petition from the Belarusian employer."],
  ["Permit Processing Time", "Standard processing times for Belarusian work permits range from 15 to 30 working days from the date of official submission to the Department of Humanitarian Affairs and Citizenship."],
  ["Required Documents", "Employer UNP registration proof, employment contract, completed state application form, and receipt of government fee payment."],
  ["Processing Authority", "Ministry of Internal Affairs of the Republic of Belarus — Department of Citizenship and Migration."],
  ["Corporate Documents", "Corporate charter, state registration certificate, tax clearance document, and proof of non-availability of local Belarusian candidates for the advertised position."],
];

const BLOGS = [
  ["Do You Need a Residence Card (Karta Pobytu) in Poland?", "March 18, 2024", "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=120&q=80"],
  ["What is a Type C, D, and E Work Permit in Poland?", "March 18, 2024", "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=120&q=80"],
  ["Do Applicants Need German Language Skills for a Work Permit?", "March 18, 2024", "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=120&q=80"],
  ["What is the EU Blue Card in Germany?", "March 14, 2024", "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=120&q=80"],
  ["Is Police Clearance Required for a Canada Work Permit?", "March 14, 2024", "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=120&q=80"],
];

function BelarusWorkPermitVerifyInner({ categorySlug = "belarus-work-permit" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "result">("home");
  const [keyword, setKeyword] = useState("");
  const [activeAcc, setActiveAcc] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [qrUrl, setQrUrl] = useState("");

  async function runSearch(params: { id?: string; keyword?: string }) {
    setView("result");
    setLoading(true);
    setError("");
    setRecord(null);
    setQrUrl("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.keyword) qs.set("q", params.keyword);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setError("Не найдено записей или виз/разрешений по данному запросу УНП / Паспорту / Номеру. (No valid record found matching the requested UNP / Passport / Document Number.)");
        return;
      }
      setRecord(data.record);
      if (typeof window !== "undefined") {
        const key = pick(data.record, ["passportNumber", "visaNumber"], ["unp"]) || data.record._id;
        const verifyLink = `${window.location.origin}${window.location.pathname}?keyword=${encodeURIComponent(key)}`;
        setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=${encodeURIComponent(verifyLink)}`);
      }
    } catch {
      setError("Server error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const kw = (
      searchParams.get("keyword") ||
      searchParams.get("unp") ||
      searchParams.get("document") ||
      searchParams.get("passport") ||
      searchParams.get("q") ||
      ""
    ).trim();
    if (id || kw) {
      setKeyword(kw);
      runSearch({ id, keyword: kw });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("home");
    setRecord(null);
    setError("");
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  const applicantName = record ? (pick(record, ["fullName"], ["full_name"]) || [pick(record, [], ["given_names"]), pick(record, [], ["surname"])].filter(Boolean).join(" ")) : "";
  const passportNo = record ? pick(record, ["passportNumber"], ["passport_number"]) : "";
  const nationality = record ? pick(record, ["nationality"], ["nationality"]) : "";
  const permitNo = record ? pick(record, ["visaNumber", "refNumber"], ["visa_number", "permit_no"]) : "";
  const issueDate = record ? pick(record, ["issueDate"], ["issue_date"]) : "";
  const expireDate = record ? pick(record, ["expireDate"], ["expire_date", "evisa_expire_date"]) : "";
  const status = record ? pick(record, ["status"], ["status"]) || "Active" : "Active";
  const unp = record ? pick(record, [], ["unp"]) : "";
  const employer = record ? pick(record, [], ["naimenovanie", "employer"]) : "";
  const position = record ? pick(record, [], ["position"]) : "";
  const workplace = record ? pick(record, [], ["workplace"]) : "";
  const isExpired = ["expired", "cancelled"].includes(status.toLowerCase());

  return (
    <div className="bwp-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&display=swap');
        .bwp-root { --navy: #0b1e36; --gold: #e0a82e; --gold-h: #c79222; font-family: 'Roboto', sans-serif; color: #222; background: #fff; line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
        .bwp-root * { box-sizing: border-box; }
        .bwp-root a { text-decoration: none; color: inherit; }
        .bwp-top-bar { background: #18191b; color: #d1d5db; font-size: 13px; padding: 8px 0; }
        .bwp-wrap { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .bwp-adv { background: var(--gold); color: #fff; padding: 5px 14px; border-radius: 4px; font-weight: 500; font-size: 12px; }
        .bwp-header { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 15px 0; }
        .bwp-logo { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #1b365d; text-transform: uppercase; cursor: pointer; }
        .bwp-logo span { color: #2575fc; }
        .bwp-nav { display: flex; list-style: none; gap: 24px; align-items: center; margin: 0; padding: 0; flex-wrap: wrap; }
        .bwp-btn-check { background: var(--gold); color: #fff !important; padding: 8px 18px; border-radius: 6px; font-weight: 700; font-size: 13px; cursor: pointer; }
        .bwp-hero { background: linear-gradient(rgba(11,30,54,0.85), rgba(11,30,54,0.9)), url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80') center/cover no-repeat; color: #fff; padding: 70px 20px; text-align: center; }
        .bwp-hero h1 { font-size: 40px; font-weight: 900; margin: 0 0 16px; }
        .bwp-grid { max-width: 1200px; margin: 0 auto; padding: 0 20px 60px; display: grid; grid-template-columns: 1fr 450px; gap: 40px; align-items: start; }
        .bwp-feat-icon { width: 28px; height: 28px; border-radius: 50%; background: var(--gold); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; flex-shrink: 0; margin-top: 2px; }
        .bwp-form-card { background: #fff; border: 2px solid var(--gold); border-radius: 12px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
        .bwp-fc { width: 100%; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13.5px; background: #f8fafc; color: #000; }
        .bwp-btn-submit { background: var(--gold); color: #fff; border: none; padding: 12px 26px; border-radius: 6px; font-size: 15px; font-weight: 700; cursor: pointer; align-self: flex-end; }
        .bwp-acc-grid { max-width: 1200px; margin: 0 auto; padding: 0 20px 60px; display: grid; grid-template-columns: 1fr 400px; gap: 40px; }
        .bwp-acc-item { border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; margin-bottom: 12px; }
        .bwp-acc-h { padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; font-size: 15px; font-weight: 700; color: var(--navy); background: #fff; border: none; width: 100%; text-align: left; }
        .bwp-acc-badge { width: 24px; height: 24px; background: var(--gold); color: #fff; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; flex-shrink: 0; }
        .bwp-cta { background: var(--gold); color: #fff; padding: 30px 20px; }
        .bwp-res-wrap { max-width: 1100px; width: 100%; margin: -30px auto 60px; padding: 0 20px; position: relative; z-index: 10; flex: 1; }
        .bwp-search-card { background: #fff; padding: 28px; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); margin-bottom: 30px; border: 2px solid var(--gold); }
        .bwp-search-form { display: flex; gap: 12px; }
        .bwp-btn-search { background: var(--gold); color: #fff; border: none; padding: 12px 26px; border-radius: 8px; font-weight: 800; font-size: 15px; cursor: pointer; white-space: nowrap; }
        .bwp-details-card { background: #fff; border-radius: 16px; box-shadow: 0 10px 35px rgba(0,0,0,0.06); overflow: hidden; border: 1px solid #e2e8f0; }
        .bwp-details-head { background: linear-gradient(135deg, #0b1e36 0%, #1e3a8a 100%); color: #fff; padding: 28px 35px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        .bwp-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
        .bwp-info-box { background: #f8fafc; padding: 16px 20px; border-radius: 10px; border: 1px solid #e2e8f0; }
        .bwp-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        .bwp-table th, .bwp-table td { padding: 12px 16px; border: 1px solid #cbd5e1; font-size: 14px; text-align: left; }
        .bwp-table th { background: #f1f5f9; color: var(--navy); font-weight: 800; width: 32%; }
        .bwp-footer { background: var(--navy); color: #fff; padding: 40px 0 20px; margin-top: auto; }
        @media (max-width: 900px) {
          .bwp-grid, .bwp-acc-grid, .bwp-info-grid { grid-template-columns: 1fr; }
          .bwp-search-form { flex-direction: column; }
          .bwp-nav { display: none; }
        }
      `}</style>

      <div className="bwp-top-bar">
        <div className="bwp-wrap">
          <span>Open Hours : Mon - Fri : 09:00 - 18:00</span>
          <a href="#advertise" onClick={(e) => e.preventDefault()} className="bwp-adv">Advertise with Us</a>
        </div>
      </div>

      <header className="bwp-header">
        <div className="bwp-wrap">
          <div onClick={resetHome}>
            <div className="bwp-logo">WORKPERMIT<span>CHECK</span></div>
            <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Verify Work Permits &amp; Visas Everywhere</div>
          </div>
          <ul className="bwp-nav">
            <li><a href="#home" onClick={resetHome}>Home</a></li>
            <li><a href="#about" onClick={(e) => e.preventDefault()}>About</a></li>
            <li><a href="#services" onClick={(e) => e.preventDefault()}>Services</a></li>
            <li><a href="#blogs" onClick={(e) => e.preventDefault()}>Blogs</a></li>
            <li><a href="#contact" onClick={(e) => e.preventDefault()}>Contact Us</a></li>
            <li><a href="#check" onClick={(e) => { e.preventDefault(); setView("result"); }} className="bwp-btn-check">Check Now</a></li>
          </ul>
        </div>
      </header>

      {view === "home" ? (
        <>
          <section className="bwp-hero">
            <div style={{ maxWidth: 900, margin: "0 auto" }}>
              <h1>Work Permits in Belarus</h1>
              <p style={{ fontSize: 15, color: "#e2e8f0", marginBottom: 20 }}>
                Belarus has strict regulations when it comes to work permits, making it essential to verify the validity of your permit to ensure compliance with the law and avoid potential issues.
              </p>
              <div style={{ fontSize: 13, color: "#cbd5e1" }}><span style={{ color: "var(--gold)" }}>Home</span> / Belarus</div>
            </div>
          </section>

          <div style={{ textAlign: "center", maxWidth: 900, margin: "50px auto 36px", padding: "0 20px" }}>
            <span style={{ color: "var(--gold)", fontSize: 12, fontWeight: 700, letterSpacing: 1.5 }}>KEY INFORMATION</span>
            <h2 style={{ fontSize: 30, fontWeight: 800, color: "var(--navy)", margin: "6px 0 14px" }}>Verify Your Belarus Work Permit for a Secure Job in Belarus</h2>
            <p style={{ fontSize: 15, color: "#555" }}>Our professional work permit verification service ensures that your visa documentation is genuine, giving you peace of mind.</p>
          </div>

          <div className="bwp-grid">
            <div>
              <div style={{ color: "var(--gold)", fontSize: 12, fontWeight: 700 }}>WHY VERIFICATION IS CRITICAL</div>
              <h2 style={{ fontSize: 28, fontWeight: 800, color: "var(--navy)", margin: "4px 0 14px" }}>What Our Service Offers</h2>
              <p style={{ color: "#555", marginBottom: 24 }}>Don&apos;t leave your future in Belarus to chance. Verify your work permit today!</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  ["Expert Validation", "Our team of specialists carefully reviews your work permit to confirm its authenticity."],
                  ["Quick Turnaround", "Get fast results so you can proceed with your job application without delay."],
                  ["Confidential Assistance", "We handle your information with the utmost confidentiality."],
                  ["Protect Yourself From Scams", "Fake work permits can lead to financial loss and legal issues."],
                  ["Ensure Legal Employment", "Confirm proper authorization to work legally in Belarus."],
                  ["Build Employer Trust", "Providing verified documents reflects your professionalism."],
                ].map(([t, d]) => (
                  <div key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <div className="bwp-feat-icon">✓</div>
                    <div>
                      <h4 style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 700, color: "var(--navy)" }}>{t}</h4>
                      <p style={{ margin: 0, fontSize: 14, color: "#555" }}>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bwp-form-card" id="bwp-form">
              <h3 style={{ fontSize: 22, fontWeight: 800, color: "var(--navy)", margin: "0 0 4px" }}>Get in Touch with Us!</h3>
              <span style={{ fontSize: 13, color: "#2563eb", display: "block", marginBottom: 20 }}>Have questions? We&apos;re here to help.</span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (keyword.trim()) runSearch({ keyword: keyword.trim() });
                }}
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <input type="text" className="bwp-fc" placeholder="First Name" />
                  <input type="text" className="bwp-fc" placeholder="Last Name" />
                </div>
                <input type="email" className="bwp-fc" placeholder="Email" />
                <input type="text" className="bwp-fc" placeholder="Phone Number (+880)" />
                <select className="bwp-fc" defaultValue="Bangladesh">
                  <option>Bangladesh</option><option>India</option><option>Pakistan</option><option>Nepal</option><option>Sri Lanka</option>
                </select>
                <input type="text" className="bwp-fc" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Document Number / Passport / UNP *" required />
                <textarea className="bwp-fc" rows={2} placeholder="Additional Comments" />
                <button type="submit" className="bwp-btn-submit">Submit</button>
              </form>
            </div>
          </div>

          <div className="bwp-acc-grid">
            <div>
              {ACCORDIONS.map(([title, body], idx) => (
                <div className="bwp-acc-item" key={title}>
                  <button type="button" className="bwp-acc-h" onClick={() => setActiveAcc(activeAcc === idx ? null : idx)}>
                    <span>{title}</span>
                    <span className="bwp-acc-badge">{activeAcc === idx ? "▲" : "▼"}</span>
                  </button>
                  {activeAcc === idx && (
                    <div style={{ padding: "12px 20px 16px", fontSize: 14, color: "#555", borderTop: "1px solid #f1f5f9" }}>{body}</div>
                  )}
                </div>
              ))}
            </div>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "var(--navy)", borderBottom: "2px solid var(--navy)", paddingBottom: 8, marginBottom: 16 }}>Recent Blogs</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {BLOGS.map(([t, d, img]) => (
                  <div key={t} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={t} style={{ width: 70, height: 50, borderRadius: 4, objectFit: "cover", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--gold)", lineHeight: 1.3 }}>{t}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{d}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
                {[["US WORK PERMIT","us"],["UK WORK PERMIT","gb"],["CANADA WORK PERMIT","ca"],["CROATIA WORK PERMIT","hr"]].map(([label, cc]) => (
                  <div key={label} style={{ background: "#f1f5f9", borderRadius: 8, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "var(--navy)", marginBottom: 6 }}>{label}</div>
                      <span style={{ background: "var(--gold)", color: "#fff", padding: "4px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700 }}>Know more</span>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://flagcdn.com/w160/${cc}.png`} alt={label} style={{ width: 70, opacity: 0.85 }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bwp-cta">
            <div className="bwp-wrap">
              <h3 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Convinced We&apos;re the Right Choice? Let&apos;s Get Started</h3>
              <button type="button" onClick={() => setView("result")} style={{ background: "#111827", color: "#fff", padding: "10px 24px", borderRadius: 4, fontSize: 13, fontWeight: 800, border: "none", cursor: "pointer" }}>VERIFY NOW</button>
            </div>
          </div>
        </>
      ) : (
        <>
          <section className="bwp-hero" style={{ padding: "40px 20px 55px" }}>
            <h1 style={{ fontSize: 32 }}>Belarus Work Permit &amp; Visa Status Verification</h1>
            <p style={{ fontSize: 14, color: "#cbd5e1", margin: 0 }}>Verify official Work Permit, Special License, and UNP (УНП) Registration Status</p>
          </section>

          <div className="bwp-res-wrap">
            <div className="bwp-search-card">
              <div style={{ fontSize: 17, fontWeight: 800, color: "var(--navy)", marginBottom: 12 }}>
                Search by UNP (УНП), Passport Number, Permit No or Full Name
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (keyword.trim()) runSearch({ keyword: keyword.trim() });
                }}
                className="bwp-search-form"
              >
                <input type="text" className="bwp-fc" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Enter UNP, Passport Number or Permit Number..." required style={{ flex: 1, padding: "13px 16px", fontSize: 15 }} />
                <button type="submit" className="bwp-btn-search">Check Visa Status</button>
              </form>
            </div>

            {loading ? (
              <div className="bwp-search-card" style={{ textAlign: "center", fontWeight: 700, borderColor: "#cbd5e1" }}>Checking Belarus Work Permit record...</div>
            ) : record ? (
              <div className="bwp-details-card">
                <div className="bwp-details-head">
                  <div>
                    <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Republic of Belarus — Verified Work Permit Record</h2>
                    <p style={{ fontSize: 13.5, color: "#93c5fd", margin: 0 }}>Special Authorization for Foreign Employee Employment</p>
                  </div>
                  <div style={{ border: `1.5px solid ${isExpired ? "#ef4444" : "#10b981"}`, color: isExpired ? "#ef4444" : "#10b981", background: isExpired ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)", padding: "8px 20px", borderRadius: 30, fontSize: 14, fontWeight: 800, textTransform: "uppercase" }}>
                    {status}
                  </div>
                </div>
                <div style={{ padding: 30 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "var(--navy)", marginBottom: 16, paddingBottom: 8, borderBottom: "2px solid #e2e8f0" }}>
                    Worker Personal &amp; Passport Details
                  </div>
                  <div className="bwp-info-grid">
                    {([
                      ["Full Name of Worker", applicantName.toUpperCase()],
                      ["Passport Number", passportNo],
                      ["Nationality", nationality.toUpperCase()],
                      ["Payer Account Number (УНП)", unp],
                      ["Permit Number", permitNo],
                      ["Document Status", status.toUpperCase()],
                    ] as [string, string][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <div className="bwp-info-box" key={lbl}>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#64748b", marginBottom: 4 }}>{lbl}</div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: lbl.includes("УНП") ? "#2563eb" : lbl.includes("Status") ? (isExpired ? "#ef4444" : "#10b981") : "var(--navy)" }}>{val}</div>
                        </div>
                      ))}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "var(--navy)", marginBottom: 12, paddingBottom: 8, borderBottom: "2px solid #e2e8f0" }}>
                    Sponsoring Employer &amp; Work Permit Details
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", borderRadius: 12, padding: 24, overflowX: "auto" }}>
                    <table className="bwp-table"><tbody>
                      {unp && <tr><th>UNP (УНП) Registration</th><td><strong style={{ color: "#2563eb" }}>{unp}</strong></td></tr>}
                      {employer && <tr><th>Employer Name (Наименование)</th><td><strong>{employer}</strong></td></tr>}
                      {position && <tr><th>Job Position / Profession</th><td>{position}</td></tr>}
                      {workplace && <tr><th>Workplace Address</th><td>{workplace}</td></tr>}
                      {hasValue(issueDate) && <tr><th>Issue Date</th><td>{issueDate}</td></tr>}
                      {hasValue(expireDate) && <tr><th>E-Visa / Permit Expiration Date</th><td><strong>{expireDate}</strong></td></tr>}
                      <tr><th>Issuing Authority</th><td>Department of Citizenship &amp; Migration of the Republic of Belarus</td></tr>
                    </tbody></table>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, paddingTop: 18, borderTop: "1px dashed #cbd5e1", flexWrap: "wrap", gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)" }}>Verified via WorkPermitCheck Registry Platform</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>Record ID: #{record._id.slice(-6).toUpperCase()}</div>
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {qrUrl && <img src={qrUrl} alt="QR Code" style={{ width: 110, height: 110, border: "1px solid #cbd5e1", padding: 5, borderRadius: 6 }} />}
                    </div>
                  </div>
                </div>
              </div>
            ) : error ? (
              <div style={{ background: "#fff", borderRadius: 14, padding: "45px 30px", textAlign: "center", border: "1px solid #fee2e2" }}>
                <div style={{ width: 60, height: 60, background: "#fee2e2", color: "#ef4444", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 16px" }}>⚠</div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "#991b1b", marginBottom: 10 }}>Document / UNP Verification Not Found</h3>
                <p style={{ fontSize: 14, color: "#64748b", maxWidth: 600, margin: "0 auto 22px" }}>{error}</p>
                <button type="button" onClick={resetHome} className="bwp-btn-search">Return to Home Page</button>
              </div>
            ) : null}
          </div>
        </>
      )}

      <footer className="bwp-footer">
        <div className="bwp-wrap" style={{ paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="bwp-logo" style={{ color: "#fff" }}>WORKPERMIT<span style={{ color: "var(--gold)" }}>CHECK</span></div>
          <div style={{ fontSize: 13, color: "#cbd5e1", display: "flex", gap: 20 }}>
            <span>Blog</span><span>News</span><span>Sponsors</span><span>FAQs</span>
          </div>
        </div>
        <div className="bwp-wrap" style={{ paddingTop: 20, fontSize: 12, color: "#94a3b8" }}>
          <span>Privacy Policy | Cookie Policy | Terms | Sitemap</span>
          <span>© 2026 - workpermitcheck.com. All Rights Reserved</span>
        </div>
      </footer>
    </div>
  );
}

export function BelarusWorkPermitVerify({ categorySlug = "belarus-work-permit" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <BelarusWorkPermitVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
