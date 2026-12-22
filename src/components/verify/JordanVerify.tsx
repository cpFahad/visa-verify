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
  visaType?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  extraData?: Record<string, unknown>;
}

function makeCaptcha(): string {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getExtra(rec: VerifyRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}/${d.getFullYear()}`;
}

function JordanVerifyInner({ categorySlug = "jordan-evisa" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "status">("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [dob, setDob] = useState("");
  const [captchaCode, setCaptchaCode] = useState("JRD7K4");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  useEffect(() => {
    setCaptchaCode(makeCaptcha());
  }, []);

  async function runSearch(params: { id?: string; q?: string }) {
    setView("status");
    setLoading(true);
    setErrorMessage("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMessage(
          "Not found visa: No Jordan visa found for this Passport Number or Visa Number."
        );
      }
    } catch {
      setErrorMessage("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q = searchParams.get("q") || searchParams.get("passport") || "";
    if (id) void runSearch({ id });
    else if (q) {
      setKeyword(q);
      void runSearch({ q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = captchaInput.replace(/\s+/g, "").toUpperCase();
    const expected = captchaCode.replace(/\s+/g, "").toUpperCase();
    setCaptchaCode(makeCaptcha());
    setCaptchaInput("");
    if (cleaned !== expected) {
      setRecord(null);
      setErrorMessage("Invalid Confirmation Code. Please enter the new code shown below.");
      return;
    }
    if (!keyword.trim()) {
      setErrorMessage("Please enter a Passport Number or Visa Number.");
      return;
    }
    void runSearch({ q: keyword.trim() });
  };

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/jordan?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="jo-root">
      <style>{`
        .jo-root { font-family: 'Open Sans', Arial, sans-serif; background: #fff; color: #334155; line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
        .jo-header { background: #fff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 99; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
        .jo-nav-in { max-width: 1240px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; }
        .jo-logos { display: flex; align-items: center; gap: 12px; background: none; border: none; cursor: pointer; }
        .jo-logos img { height: 44px; object-fit: contain; }
        .jo-links { display: flex; align-items: center; gap: 20px; }
        .jo-link { background: none; border: none; color: #1e293b; font-size: 14px; font-weight: 600; cursor: pointer; }
        .jo-link:hover, .jo-link.active { color: #2a9d68; }
        .jo-apply { background: #2a9d68; color: #fff; padding: 10px 22px; border-radius: 22px; font-size: 14px; font-weight: 700; border: none; cursor: pointer; }
        .jo-mobbar { display: none; align-items: center; justify-content: space-between; padding: 10px 16px; }
        .jo-drawer { display: flex; flex-direction: column; padding: 12px 20px; gap: 10px; border-top: 1px solid #f1f5f9; }
        .jo-hero { position: relative; height: 360px; background: url('/images/jordan/air.png') center/cover no-repeat; display: flex; flex-direction: column; justify-content: space-between; padding: 40px 48px 24px; color: #fff; }
        .jo-hero::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.3), rgba(0,0,0,.1) 50%, rgba(0,0,0,.65)); }
        .jo-hero-t, .jo-hero-b { position: relative; z-index: 2; }
        .jo-hero h1 { font-size: 40px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,.3); }
        .jo-main { max-width: 1140px; margin: 40px auto; padding: 0 24px; width: 100%; }
        .jo-ptitle { color: #2a9d68; font-size: 30px; font-weight: 700; margin-bottom: 24px; }
        .jo-trow { display: flex; align-items: center; gap: 28px; margin-bottom: 48px; flex-wrap: wrap; }
        .jo-tcard { background: #f1f4f6; border-radius: 12px; padding: 34px 38px; flex: 1; min-width: 260px; }
        .jo-tcard h2 { font-size: 25px; font-weight: 700; color: #1e293b; }
        .jo-sbtn-green { background: #2a9d68; color: #fff; border: none; padding: 12px 32px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .jo-crow { display: flex; align-items: center; gap: 46px; margin-bottom: 56px; }
        .jo-crow.rev { flex-direction: row-reverse; }
        .jo-ctext { flex: 1; }
        .jo-ctext h3 { color: #2a9d68; font-size: 22px; font-weight: 700; margin-bottom: 14px; }
        .jo-ctext p, .jo-ctext li { color: #475569; font-size: 14px; line-height: 1.7; margin-bottom: 10px; list-style: none; }
        .jo-cimg { flex: 1; }
        .jo-cimg img { width: 100%; height: 260px; object-fit: cover; box-shadow: 0 4px 15px rgba(0,0,0,.06); }
        .jo-cr { border-radius: 0 90px 90px 0; }
        .jo-cl { border-radius: 90px 0 0 90px; }
        .jo-app { max-width: 960px; margin: 48px auto 70px; padding: 0 24px; width: 100%; }
        .jo-atitle { color: #8b1c20; font-size: 28px; font-weight: 700; margin-bottom: 24px; }
        .jo-alert { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; padding: 14px 18px; border-radius: 8px; margin-bottom: 20px; font-weight: 700; text-align: center; }
        .jo-fgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 28px; margin-bottom: 28px; }
        .jo-fitem { display: flex; flex-direction: column; gap: 8px; }
        .jo-fitem label { font-size: 14px; color: #475569; font-weight: 500; }
        .jo-inp { width: 100%; padding: 12px 16px; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 8px; font-size: 14px; }
        .jo-cap { background: repeating-linear-gradient(45deg, #f1f5f9, #f1f5f9 10px, #fff 10px, #fff 20px); border: 1px solid #cbd5e1; padding: 10px 20px; border-radius: 6px; font-family: monospace; font-size: 22px; font-weight: 800; letter-spacing: 6px; color: #8b1c20; cursor: pointer; width: fit-content; user-select: none; }
        .jo-btnred { background: #8b1c20; color: #fff; border: none; padding: 12px 36px; border-radius: 6px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .jo-btnback { background: #fff; color: #8b1c20; border: 1px solid #8b1c20; padding: 12px 28px; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; }
        .jo-tblwrap { margin-top: 32px; overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 4px; }
        .jo-tbl { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .jo-tbl th { background: #8b1c20; color: #fff; padding: 13px 16px; text-align: left; white-space: nowrap; }
        .jo-tbl td { padding: 15px 16px; color: #334155; border-top: 1px solid #e2e8f0; }
        .jo-dl { background: #1e5e2e; color: #fff; border: none; padding: 13px 32px; border-radius: 6px; font-size: 16px; font-weight: 700; cursor: pointer; }
        .jo-print { display: none; }
        .jo-page { width: 210mm; min-height: 280mm; background: #fff; margin: 0 auto; padding: 12mm 14mm; page-break-after: always; }
        .jo-stbl { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .jo-stbl th { background: #737373; color: #fff; font-size: 14px; padding: 7px 10px; border: 2px solid #fff; }
        .jo-stbl td { background: #ebebeb; border: 2px solid #fff; padding: 6px 12px; font-size: 12.5px; color: #000; }
        .jo-footer { background: #1e2229; color: #94a3b8; padding: 44px 0 24px; font-size: 13px; margin-top: auto; }
        .jo-fin { max-width: 1140px; margin: 0 auto; padding: 0 24px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px; }
        .jo-fin h4 { color: #fff; font-size: 16px; margin-bottom: 14px; }
        @media (max-width: 860px) { .jo-nav-in { display: none; } .jo-mobbar { display: flex; } .jo-crow, .jo-crow.rev { flex-direction: column; } .jo-fgrid, .jo-fin { grid-template-columns: 1fr; } .jo-hero { height: 240px; padding: 24px 20px; } .jo-hero h1 { font-size: 28px; } }
        @media print { .jo-header, .jo-app, .jo-footer { display: none !important; } .jo-print { display: block !important; } .jo-page:last-child { page-break-after: avoid; } }
      `}</style>

      <header className="jo-header">
        <div className="jo-nav-in">
          <button type="button" className="jo-logos" onClick={() => setView("home")}>
            <img src="/images/jordan/logo.png" alt="Jordan eVisa" />
            <img src="/images/jordan/logo2.png" alt="Jordan Coat of Arms" />
          </button>
          <div className="jo-links">
            <button type="button" className="jo-link" onClick={() => setView("home")}>
              About Jordan
            </button>
            <button type="button" className="jo-link" onClick={() => setView("home")}>
              Services
            </button>
            <button
              type="button"
              className={`jo-link ${view === "status" ? "active" : ""}`}
              onClick={() => setView("status")}
            >
              Visa Status
            </button>
            <button type="button" className="jo-link" onClick={() => setView("home")}>
              Home
            </button>
            <button type="button" className="jo-apply" onClick={() => setView("status")}>
              Apply for e-Visa
            </button>
          </div>
        </div>
        <div className="jo-mobbar">
          <button
            type="button"
            style={{ background: "none", border: "none", fontSize: 22 }}
            onClick={() => setMobileOpen((v) => !v)}
          >
            &#9776;
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            <img src="/images/jordan/logo.png" alt="Jordan" style={{ height: 32 }} />
            <img src="/images/jordan/logo2.png" alt="Emblem" style={{ height: 34 }} />
          </div>
          <button
            type="button"
            style={{ background: "none", border: "none", fontSize: 18 }}
            onClick={() => setView("status")}
          >
            &#128269;
          </button>
        </div>
        {mobileOpen && (
          <div className="jo-drawer">
            <button
              type="button"
              className="jo-link"
              onClick={() => {
                setView("home");
                setMobileOpen(false);
              }}
            >
              Home
            </button>
            <button
              type="button"
              className="jo-link"
              onClick={() => {
                setView("status");
                setMobileOpen(false);
              }}
            >
              Visa Status
            </button>
          </div>
        )}
      </header>

      {view === "home" ? (
        <main style={{ flex: 1 }}>
          <section className="jo-hero">
            <div className="jo-hero-t">
              <h1>Travel Visas</h1>
            </div>
            <div className="jo-hero-b" style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
              <span>Home / Before your visit / Travel Visas</span>
              <span>Share</span>
            </div>
          </section>
          <div className="jo-main">
            <h1 className="jo-ptitle">Travel Visas</h1>
            <div className="jo-trow">
              <div className="jo-tcard">
                <h2>The visa you need to visit the Hashemite Kingdom of Jordan</h2>
              </div>
              <button type="button" className="jo-sbtn-green" onClick={() => setView("status")}>
                Visa Status
              </button>
            </div>
            <div className="jo-crow">
              <div className="jo-ctext">
                <h3>Travel Visas to Jordan: Navigating Your Entry for your Jordanian Adventure</h3>
                <p>
                  When planning your journey to Jordan, it&apos;s crucial to understand the visa
                  requirements to ensure a smooth entry into this captivating destination.
                </p>
              </div>
              <div className="jo-cimg">
                <img src="/images/jordan/hand-visa.png" alt="Hand Visa" className="jo-cr" />
              </div>
            </div>
            <div className="jo-crow rev">
              <div className="jo-ctext">
                <h3>Visa Types</h3>
                <p>
                  Most travelers visiting Jordan apply for the single-entry tourist visa. For
                  longer stays or multiple entries, a 6-month or 1-year visa is recommended.
                </p>
              </div>
              <div className="jo-cimg">
                <img src="/images/jordan/laptop.png" alt="Laptop" className="jo-cl" />
              </div>
            </div>
            <div className="jo-crow">
              <div className="jo-ctext">
                <h3>Duration of Stay</h3>
                <p>
                  Tourist visas typically allow stays of 1 month or 3 months, depending on the type
                  issued.
                </p>
              </div>
              <div className="jo-cimg">
                <img src="/images/jordan/bag.png" alt="Travel Bag" className="jo-cr" />
              </div>
            </div>
            <div className="jo-crow rev">
              <div className="jo-ctext">
                <h3>Application Process</h3>
                <ul>
                  <li>&gt;&gt; Visit the official Jordanian e-visa portal.</li>
                  <li>&gt;&gt; Complete the online application form.</li>
                  <li>&gt;&gt; Submit passport-sized photo and passport copy.</li>
                  <li>&gt;&gt; Pay the visa fee securely online.</li>
                </ul>
              </div>
              <div className="jo-cimg">
                <img
                  src="/images/jordan/aplication-process.png"
                  alt="Application Process"
                  className="jo-cl"
                />
              </div>
            </div>
            <div className="jo-crow">
              <div className="jo-ctext">
                <h3>Visa Fees</h3>
                <p>
                  Visa fees vary based on the type and duration of stay. Check the official Jordan
                  visa portal for accurate fee details.
                </p>
              </div>
              <div className="jo-cimg">
                <img src="/images/jordan/visa-fees.png" alt="Visa Fees" className="jo-cr" />
              </div>
            </div>
          </div>
        </main>
      ) : (
        <main className="jo-app" style={{ flex: 1 }}>
          <h2 className="jo-atitle">Search Applications</h2>
          {errorMessage && <div className="jo-alert">{errorMessage}</div>}
          <div style={{ marginBottom: 20, fontSize: 14, fontWeight: 600, display: "flex", gap: 8, alignItems: "center" }}>
            <input type="radio" checked readOnly style={{ accentColor: "#8b1c20", width: 17, height: 17 }} />
            <span>Search by Passport / Visa Number</span>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="jo-fgrid">
              <div className="jo-fitem">
                <label htmlFor="jo-kw">Passport / Visa Number</label>
                <input
                  id="jo-kw"
                  className="jo-inp"
                  type="text"
                  placeholder="Enter passport or visa number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
              </div>
              <div className="jo-fitem">
                <label htmlFor="jo-dob">Date of Birth</label>
                <input
                  id="jo-dob"
                  className="jo-inp"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
              </div>
              <div className="jo-fitem">
                <div
                  className="jo-cap"
                  title="Click to refresh code"
                  onClick={() => setCaptchaCode(makeCaptcha())}
                >
                  {captchaCode.split("").join(" ")}
                </div>
              </div>
              <div className="jo-fitem">
                <label htmlFor="jo-cap">* Confirmation Code</label>
                <input
                  id="jo-cap"
                  className="jo-inp"
                  type="text"
                  placeholder="Enter code above"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  required
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <button type="submit" className="jo-btnred" disabled={loading}>
                {loading ? "Searching..." : "Search"}
              </button>
              <button type="button" className="jo-btnback" onClick={() => setView("home")}>
                Back to Home Page
              </button>
            </div>
          </form>

          {record && (
            <>
              <div className="jo-tblwrap">
                <table className="jo-tbl">
                  <thead>
                    <tr>
                      <th>Details</th>
                      <th>Visa/Approval Number</th>
                      <th>Visitor Name</th>
                      <th>Nationality</th>
                      <th>Visa/Approval Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#8b1c20",
                            fontWeight: 700,
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          See More
                        </button>
                      </td>
                      <td>{record.visaNumber || "-"}</td>
                      <td>{(record.fullName || "").toUpperCase()}</td>
                      <td>{(record.nationality || "").toUpperCase()}</td>
                      <td>
                        Visa is valid from{" "}
                        {fmtDate(record.issueDate || getExtra(record, "date_of_issue"))}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div style={{ textAlign: "center", marginTop: 28 }}>
                <button type="button" className="jo-dl" onClick={() => window.print()}>
                  &#10515; Download Document
                </button>
              </div>
            </>
          )}
        </main>
      )}

      {record && (
        <div className="jo-print">
          <div className="jo-page">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <img src="/images/jordan/logo.png" alt="eVISA Jordan" style={{ height: 54 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 10, textAlign: "right" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, direction: "rtl" }}>
                    المملكة الأردنية الهاشمية &ndash; وزارة الداخلية
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>
                    The Hashemite Kingdom of Jordan - Ministry of Interior
                  </div>
                </div>
                <img src="/images/jordan/logo2.png" alt="Coat of Arms" style={{ height: 58 }} />
              </div>
            </div>
            <div style={{ textAlign: "center", fontSize: 22, fontWeight: 700, margin: "10px 0" }}>
              تأشيرة إلكترونية &ndash; e-VISA
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#c06c54", fontSize: 20, marginBottom: 10 }}>
              <span>Welcome to Jordan</span>
              <span style={{ direction: "rtl" }}>اهلا وسهلا بكم في الأردن</span>
            </div>
            <table className="jo-stbl">
              <thead>
                <tr>
                  <th colSpan={3}>Visa Information - معلومات التأشيرة</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ["Visa Number", record.visaNumber, "رقم التأشيرة"],
                  ["Visa Type", record.visaType, "نوع التأشيرة"],
                  ["Date of Issue", fmtDate(record.issueDate || getExtra(record, "date_of_issue")), "تاريخ الإصدار"],
                  ["Visa Period", getExtra(record, "visa_period", "visaPeriod"), "مدة التأشيرة"],
                  ["Visa Purpose", getExtra(record, "visa_purpose", "visaPurpose"), "الغاية من التأشيرة"],
                  ["Valid Until", fmtDate(record.expireDate || getExtra(record, "valid_until")), "صالحة لغاية"],
                ] as [string, string | undefined, string][])
                  .filter(([, val]) => hasValue(val))
                  .map(([en, val, ar]) => (
                    <tr key={en}>
                      <td style={{ width: "25%", fontWeight: 700 }}>{en}</td>
                      <td style={{ width: "50%", textAlign: "center" }}>{val}</td>
                      <td style={{ width: "25%", textAlign: "right", direction: "rtl" }}>{ar}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <table className="jo-stbl">
              <thead>
                <tr>
                  <th colSpan={3}>Visitor Information - معلومات الزائر</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ["Full Name", record.fullName, "الاسم الكامل"],
                  ["Nationality", record.nationality, "الجنسية"],
                  ["Birth Date", fmtDate(getExtra(record, "birth_date", "dob", "date_of_birth")), "تاريخ الميلاد"],
                  ["Passport Number", record.passportNumber, "رقم جواز السفر"],
                ] as [string, string | undefined, string][])
                  .filter(([, val]) => hasValue(val))
                  .map(([en, val, ar]) => (
                    <tr key={en}>
                      <td style={{ width: "25%", fontWeight: 700 }}>{en}</td>
                      <td style={{ width: "50%", textAlign: "center" }}>{val}</td>
                      <td style={{ width: "25%", textAlign: "right", direction: "rtl" }}>{ar}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <table className="jo-stbl">
              <thead>
                <tr>
                  <th colSpan={3}>Payment Information - معلومات الدفع</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ["Visa Fees", getExtra(record, "visa_fees", "visaFees"), "رسوم التأشيرة"],
                  ["E-Payment No.", getExtra(record, "epayment_no", "epaymentNo"), "رقم الدفع الإلكتروني"],
                  ["Payment Type", getExtra(record, "payment_type", "paymentType"), "طريقة الدفع"],
                ] as [string, string | undefined, string][])
                  .filter(([, val]) => hasValue(val))
                  .map(([en, val, ar]) => (
                    <tr key={en}>
                      <td style={{ width: "25%", fontWeight: 700 }}>{en}</td>
                      <td style={{ width: "50%", textAlign: "center" }}>{val}</td>
                      <td style={{ width: "25%", textAlign: "right", direction: "rtl" }}>{ar}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {qrUrl && (
              <div style={{ marginTop: 18 }}>
                <img src={qrUrl} alt="QR Code" style={{ width: 118, height: 118 }} />
              </div>
            )}
          </div>
          <div className="jo-page">
            <div style={{ textAlign: "center", margin: "24px 0" }}>
              <img src="/images/jordan/log3.png" alt="Jordan Flag" style={{ maxHeight: 110 }} />
            </div>
            <p style={{ fontSize: 12.5, textAlign: "center", marginBottom: 30 }}>
              Jordan is a charming and fascinating country with a rich history, diverse cultural
              heritage, and hospitable people. Visit www.visitjordan.com.
            </p>
            <div style={{ textAlign: "center", margin: "24px 0" }}>
              <img src="/images/jordan/logo4.png" alt="Amen 911" style={{ maxHeight: 110 }} />
            </div>
            <p style={{ fontSize: 12.5, textAlign: "center" }}>
              Download &quot;Amen 911&quot; from your smartphone app store. For emergencies, dial 911.
            </p>
          </div>
        </div>
      )}

      <footer className="jo-footer">
        <div className="jo-fin">
          <div>
            <img src="/images/jordan/logo2.png" alt="Jordan Coat of Arms" style={{ height: 52, marginBottom: 12 }} />
            <p>Amman, Jordan</p>
            <p>All Rights Reserved &copy; 2024</p>
          </div>
          <div>
            <h4>Contact Us</h4>
            <p>National Contact Center: 065008080</p>
            <p>Support: evisa.gov.jo</p>
          </div>
          <div>
            <h4>Download Server</h4>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <img src="/images/jordan/app-store.png" alt="App Store" style={{ height: 34 }} />
              <img src="/images/jordan/google-pay.png" alt="Google Play" style={{ height: 34 }} />
              <img src="/images/jordan/app-glary.png" alt="App Gallery" style={{ height: 34 }} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function JordanVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <JordanVerifyInner {...props} />
    </Suspense>
  );
}
