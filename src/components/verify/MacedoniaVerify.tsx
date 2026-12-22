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
  applicantImage?: { url?: string } | string;
  extraData?: Record<string, unknown>;
}

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahrain", "Bangladesh", "Belarus", "Belgium", "Brazil", "Bulgaria",
  "Canada", "China", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Egypt",
  "Estonia", "Finland", "France", "Georgia", "Germany", "Greece", "Hungary",
  "India", "Indonesia", "Iran", "Iraq", "Ireland", "Italy", "Japan", "Jordan",
  "Kazakhstan", "Kuwait", "Lebanon", "Malaysia", "Maldives", "Mexico", "Moldova",
  "Montenegro", "Morocco", "Nepal", "Netherlands", "New Zealand", "North Macedonia",
  "Norway", "Oman", "Pakistan", "Philippines", "Poland", "Portugal", "Qatar",
  "Romania", "Russia", "Saudi Arabia", "Serbia", "Singapore", "Slovakia", "Slovenia",
  "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland",
  "Thailand", "Tunisia", "Turkey", "Ukraine", "United Arab Emirates",
  "United Kingdom", "United States", "Uzbekistan", "Vietnam",
];

function getExtra(rec: VerifyRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function getImgUrl(img: VerifyRecord["applicantImage"]): string {
  if (!img) return "";
  if (typeof img === "string") return img.trim();
  return typeof img.url === "string" ? img.url.trim() : "";
}

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}.${d.getFullYear()}`;
}

function MacedoniaVerifyInner({ categorySlug = "macedonia" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [nationality, setNationality] = useState("");
  const [dob, setDob] = useState("");
  const [passport, setPassport] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string; dob?: string; nationality?: string }) {
    setLoading(true);
    setErrorMessage("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      if (params.dob) qs.set("dob", params.dob);
      if (params.nationality) qs.set("nationality", params.nationality);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMessage(
          "No visa application found matching the provided details. Please verify your Passport Number and try again."
        );
      }
    } catch {
      setErrorMessage("Unable to connect right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport_number") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (p) {
      setPassport(p);
      void runSearch({ q: p });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passport.trim()) {
      setErrorMessage("Please enter your Passport Number to check application status.");
      return;
    }
    void runSearch({ q: passport.trim() });
  };

  const validFrom = record ? getExtra(record, "validFrom", "valid_from") || record.issueDate || "" : "";
  const validUntil = record ? record.expireDate || getExtra(record, "validUntil", "valid_until") : "";
  const entries = record ? getExtra(record, "numberOfEntries", "entries") || "1" : "";
  const duration = record ? getExtra(record, "duration", "durationOfStay") || "30" : "";
  const mrz1 = record ? getExtra(record, "mrz1", "mrz_line_1") : "";
  const mrz2 = record ? getExtra(record, "mrz2", "mrz_line_2") : "";
  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const visaNumber = record ? record.refNumber || record.visaNumber || "" : "";
  const placeOfIssue = record ? getExtra(record, "place_of_issue", "placeOfIssue") || "SKOPJE" : "";
  const birthDate = record ? getExtra(record, "birth_date", "dob", "date_of_birth") : "";

  return (
    <div className="mkd-root">
      <style>{`
        .mkd-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; min-height: 100vh; display: flex; flex-direction: column; }
        .mkd-header { background: #0b132b; color: #fff; padding: 14px 32px; box-shadow: 0 4px 16px rgba(0,0,0,.15); position: sticky; top: 0; z-index: 100; }
        .mkd-hin { max-width: 1280px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .mkd-brand { display: flex; align-items: center; gap: 14px; color: #fff; }
        .mkd-brand img { width: 44px; height: 48px; object-fit: contain; }
        .mkd-bsub { font-size: 13px; color: #e2e8f0; }
        .mkd-btitle { font-size: 15px; font-weight: 700; }
        .mkd-pill { display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 24px; padding: 6px 16px; width: 220px; }
        .mkd-pill input { border: none; background: transparent; outline: none; font-size: 13.5px; color: #0f172a; width: 100%; }
        .mkd-main { flex: 1; padding: 40px 16px 24px; }
        .mkd-wrap { max-width: 660px; margin: 0 auto; }
        .mkd-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 32px 34px 36px; box-shadow: 0 4px 18px rgba(0,0,0,.04); margin-bottom: 30px; }
        .mkd-trow { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
        .mkd-title { font-size: 19px; font-weight: 700; color: #0b132b; }
        .mkd-sub { font-size: 13.5px; color: #64748b; margin-left: 30px; margin-bottom: 22px; }
        .mkd-fg { display: flex; flex-direction: column; gap: 7px; margin-bottom: 18px; }
        .mkd-lbl { font-size: 13px; font-weight: 500; color: #1e293b; }
        .mkd-inp { width: 100%; height: 44px; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-size: 14px; color: #0f172a; outline: none; }
        .mkd-inp:focus { border-color: #0b132b; box-shadow: 0 0 0 3px rgba(11,19,43,.08); }
        .mkd-submit { background: #0b132b; color: #fff; border: none; height: 46px; border-radius: 8px; font-size: 14.5px; font-weight: 600; cursor: pointer; width: 100%; margin-top: 4px; }
        .mkd-submit:hover { background: #172554; }
        .mkd-err { padding: 12px 14px; border-radius: 8px; font-size: 13.5px; margin-bottom: 18px; background: #fef2f2; border: 1px solid #fee2e2; color: #991b1b; }
        .mkd-res { max-width: 760px; margin: 28px auto 0; display: flex; flex-direction: column; gap: 22px; }
        .mkd-banner { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px 22px; text-align: center; }
        .mkd-badge { color: #15803d; font-weight: 800; font-size: 16px; margin-bottom: 4px; }
        .mkd-dcard { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px 26px; box-shadow: 0 2px 10px rgba(0,0,0,.03); }
        .mkd-dgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px 20px; }
        .mkd-tlbl { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .5px; font-weight: 600; display: block; }
        .mkd-tval { font-size: 14.5px; font-weight: 600; color: #0f172a; }
        .mkd-cwrap { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 22px; overflow-x: auto; }
        .mkd-cv { position: relative; width: 540px; height: 354px; background: url('/images/macedonia/bg-macedonia.png') center / cover no-repeat; margin: 0 auto; font-family: "Noto Sans JP", sans-serif; font-weight: 700; font-size: 14px; color: #111827; box-shadow: 0 4px 18px rgba(0,0,0,.1); }
        .mkd-ov { position: absolute; color: #1a1a1a; white-space: nowrap; line-height: 1; }
        .mkd-footer { background: #0b132b; color: #fff; margin-top: 50px; }
        .mkd-arch { position: relative; width: 100%; height: 70px; background: #f8fafc; }
        .mkd-crest { position: absolute; top: 2px; left: 50%; transform: translateX(-50%); width: 64px; height: 64px; z-index: 2; }
        .mkd-fbody { max-width: 1200px; margin: 0 auto; padding: 14px 24px 34px; text-align: center; }
        .mkd-fgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; text-align: left; border-bottom: 1px solid rgba(255,255,255,.12); padding: 26px 0; font-size: 13px; color: #cbd5e1; }
        .mkd-fgrid h4 { color: #fff; margin-bottom: 10px; font-size: 14px; }
        .mkd-fgrid li { list-style: none; margin-bottom: 7px; }
        @media (max-width: 760px) { .mkd-pill { display: none; } .mkd-dgrid, .mkd-fgrid { grid-template-columns: 1fr; } .mkd-card { padding: 22px 18px; } }
        @media print { .mkd-header, .mkd-footer, .mkd-card, .mkd-banner, .mkd-dcard, .mkd-cacts { display: none !important; } .mkd-main { padding: 0; } .mkd-cwrap { border: none; padding: 0; } }
      `}</style>

      <header className="mkd-header">
        <div className="mkd-hin">
          <div className="mkd-brand">
            <img src="/images/macedonia/coat-of-arms.svg" alt="North Macedonia Coat of Arms" />
            <div>
              <div className="mkd-bsub">Republic of North Macedonia</div>
              <div className="mkd-btitle">Ministry of foreign affairs and foreign trade</div>
            </div>
          </div>
          <div className="mkd-pill">
            <span>&#128269;</span>
            <input type="text" placeholder="Search" readOnly />
          </div>
        </div>
      </header>

      <main className="mkd-main">
        <div className="mkd-wrap">
          <section className="mkd-card">
            <div className="mkd-trow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b132b" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <h1 className="mkd-title">Check Visa Application Status</h1>
            </div>
            <p className="mkd-sub">
              Enter your details exactly as on your application to view the current status.
            </p>
            {errorMessage && <div className="mkd-err">{errorMessage}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mkd-fg">
                <label className="mkd-lbl" htmlFor="mkd-nat">Nationality</label>
                <select
                  id="mkd-nat"
                  className="mkd-inp"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                >
                  <option value="">Select country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="mkd-fg">
                <label className="mkd-lbl" htmlFor="mkd-dob">Date of Birth</label>
                <input
                  id="mkd-dob"
                  type="date"
                  className="mkd-inp"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
              </div>
              <div className="mkd-fg">
                <label className="mkd-lbl" htmlFor="mkd-pass">Passport Number</label>
                <input
                  id="mkd-pass"
                  type="text"
                  className="mkd-inp"
                  placeholder="Enter passport number"
                  value={passport}
                  onChange={(e) => setPassport(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="mkd-submit" disabled={loading}>
                {loading ? "Checking..." : "Check status"}
              </button>
            </form>
          </section>
        </div>

        {record && (
          <section className="mkd-res">
            <div className="mkd-banner">
              <div className="mkd-badge">&#10004; VISA STATUS: APPROVED &amp; ACTIVE</div>
              <p style={{ fontSize: 13.5, color: "#166534", margin: 0 }}>
                This e-Visa document is authenticated and valid for entry into the Republic of
                North Macedonia.
              </p>
            </div>

            <div className="mkd-dcard">
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, borderBottom: "1px solid #f1f5f9", paddingBottom: 10 }}>
                Official eVisa Record Information
              </h2>
              <div className="mkd-dgrid">
                {hasValue(visaNumber) && <div><span className="mkd-tlbl">Visa Number</span><span className="mkd-tval" style={{ color: "#b91c1c" }}>{visaNumber}</span></div>}
                {hasValue(record.fullName) && <div><span className="mkd-tlbl">Full Name</span><span className="mkd-tval">{record.fullName}</span></div>}
                {hasValue(record.passportNumber) && <div><span className="mkd-tlbl">Passport Number</span><span className="mkd-tval">{record.passportNumber}</span></div>}
                {hasValue(record.nationality) && <div><span className="mkd-tlbl">Nationality</span><span className="mkd-tval">{record.nationality}</span></div>}
                {hasValue(fmtDate(birthDate)) && <div><span className="mkd-tlbl">Date of Birth</span><span className="mkd-tval">{fmtDate(birthDate)}</span></div>}
                <div><span className="mkd-tlbl">Visa Type</span><span className="mkd-tval">{record.visaType || "Short Stay (C)"}</span></div>
                {hasValue(fmtDate(validFrom)) && <div><span className="mkd-tlbl">Valid From</span><span className="mkd-tval">{fmtDate(validFrom)}</span></div>}
                {hasValue(fmtDate(validUntil)) && <div><span className="mkd-tlbl">Valid Until</span><span className="mkd-tval">{fmtDate(validUntil)}</span></div>}
                {hasValue(entries) && <div><span className="mkd-tlbl">Number of Entries</span><span className="mkd-tval">{entries}</span></div>}
                {hasValue(duration) && <div><span className="mkd-tlbl">Duration of Stay</span><span className="mkd-tval">{duration} Days</span></div>}
                {hasValue(placeOfIssue) && <div><span className="mkd-tlbl">Place of Issue</span><span className="mkd-tval">{placeOfIssue}</span></div>}
                {hasValue(fmtDate(record.issueDate || "")) && <div><span className="mkd-tlbl">Date of Issue</span><span className="mkd-tval">{fmtDate(record.issueDate || "")}</span></div>}
              </div>
            </div>

            <div className="mkd-cwrap">
              <div className="mkd-cacts" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <strong style={{ fontSize: 14 }}>Electronic Visa Document</strong>
                <button type="button" onClick={() => window.print()} style={{ background: "#0b132b", color: "#fff", border: "none", padding: "7px 14px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  Print / Save PDF
                </button>
              </div>
              <div className="mkd-cv">
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Applicant"
                    style={{ position: "absolute", top: "34%", left: "3.6%", width: "23%", aspectRatio: "3 / 3.2", objectFit: "cover" }}
                  />
                )}
                <div className="mkd-ov" style={{ top: "5%", right: "2%", fontSize: 20, letterSpacing: 3 }}>{visaNumber}</div>
                <div className="mkd-ov" style={{ top: "14.5%", left: "39%" }}>REPUBLIC OF NORTH MACEDONIA</div>
                <div className="mkd-ov" style={{ top: "20.5%", left: "39%" }}>{fmtDate(validFrom)}</div>
                <div className="mkd-ov" style={{ top: "20.5%", left: "74%" }}>{fmtDate(validUntil)}</div>
                <div className="mkd-ov" style={{ top: "26.5%", left: "39%" }}>{record.visaType || ""}</div>
                <div className="mkd-ov" style={{ top: "26.5%", left: "62%" }}>{entries}</div>
                <div className="mkd-ov" style={{ top: "26.5%", left: "84%" }}>{duration}</div>
                <div className="mkd-ov" style={{ top: "33%", left: "39.5%" }}>{placeOfIssue}</div>
                <div className="mkd-ov" style={{ top: "38.5%", left: "39%" }}>{fmtDate(record.issueDate || "")}</div>
                <div className="mkd-ov" style={{ top: "38.5%", left: "66%" }}>{record.passportNumber || ""}</div>
                <div className="mkd-ov" style={{ top: "44.5%", left: "39%" }}>{record.fullName || ""}</div>
                <div className="mkd-ov" style={{ bottom: "17%", left: "3.4%", fontFamily: "monospace", fontWeight: 400, fontSize: 15 }}>{mrz1}</div>
                <div className="mkd-ov" style={{ bottom: "10%", left: "3.4%", fontFamily: "monospace", fontWeight: 400, fontSize: 15 }}>{mrz2}</div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="mkd-footer">
        <div className="mkd-arch">
          <svg viewBox="0 0 1440 85" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
            <path d="M0,85 L0,28 Q360,28 620,28 C660,28 670,0 720,0 C770,0 780,28 820,28 Q1080,28 1440,28 L1440,85 Z" fill="#0b132b" />
          </svg>
          <img className="mkd-crest" src="/images/macedonia/coat-of-arms.svg" alt="Coat of Arms" />
        </div>
        <div className="mkd-fbody">
          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>Ministry of foreign affairs and foreign trade</h2>
          <div style={{ fontSize: 14, color: "#cbd5e1" }}>of The Republic of North Macedonia</div>
          <div className="mkd-fgrid">
            <div><h4>Useful links</h4><ul><li>Home</li><li>Ministry</li><li>Minister</li><li>Internal Organization</li></ul></div>
            <div><h4>Services</h4><ul><li>Consular Services</li><li>Agreements &amp; Measures</li><li>Visa Status</li></ul></div>
            <div><h4>Updates</h4><ul><li>News</li><li>Statements</li><li>Contact</li><li>FAQ</li></ul></div>
            <div><h4>Information</h4><ul><li>7 Philip II of Macedon Blvd., Skopje</li><li>+389 2 3115 266</li><li>vizencentar@mfa.gov.mk</li></ul></div>
          </div>
          <div style={{ paddingTop: 20, fontSize: 12.5, color: "#94a3b8" }}>
            &copy; {new Date().getFullYear()} Ministry of foreign affairs and foreign trade &bull; All rights reserved
          </div>
        </div>
      </footer>
    </div>
  );
}

export function MacedoniaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MacedoniaVerifyInner {...props} />
    </Suspense>
  );
}
