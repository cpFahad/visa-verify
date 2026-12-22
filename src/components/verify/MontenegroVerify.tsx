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

function makeCaptcha(): string {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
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

function getImgUrl(img: VerifyRecord["applicantImage"]): string {
  if (!img) return "";
  if (typeof img === "string") return img.trim();
  return typeof img.url === "string" ? img.url.trim() : "";
}

function MontenegroVerifyInner({
  categorySlug = "montenegro",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [passport, setPassport] = useState("");
  const [dob, setDob] = useState("");
  const [captchaCode, setCaptchaCode] = useState("MNE4K9");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  useEffect(() => {
    setCaptchaCode(makeCaptcha());
  }, []);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
    setSearched(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.passport) qs.set("passport", params.passport);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMsg(
          "No valid Montenegro E-Visa record found matching your query. Please verify your Travel Document Number, Visa Grant Number, or Application ID and try again."
        );
      }
    } catch {
      setErrorMsg("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const kw =
      searchParams.get("keyword") ||
      searchParams.get("visa_grant_number") ||
      searchParams.get("app_id") ||
      searchParams.get("grant") ||
      "";
    const p = searchParams.get("passport") || searchParams.get("passport_number") || "";
    if (id) void runSearch({ id });
    else if (kw || p) {
      if (kw) setKeyword(kw);
      if (p) setPassport(p);
      void runSearch({ q: p || kw });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMsg("Invalid captcha code. Please try again.");
      setCaptchaCode(makeCaptcha());
      setCaptchaInput("");
      return;
    }
    const q = passport.trim() || keyword.trim();
    if (!q) return;
    setCaptchaCode(makeCaptcha());
    setCaptchaInput("");
    void runSearch({ q });
  };

  const fullName = record ? record.fullName || "" : "";
  const parts = fullName.trim().split(/\s+/);
  const surname = record ? getExtra(record, "surname") || parts.slice(-1)[0] || "" : "";
  const givenNames = record ? getExtra(record, "given_names") || parts.slice(0, -1).join(" ") || fullName || "" : "";
  const dateOfBirth = record ? getExtra(record, "date_of_birth", "dob") : "";
  const sex = record ? getExtra(record, "sex", "gender") : "";
  const nationality = record ? record.nationality || "" : "";
  const recPass = record ? record.passportNumber || "" : "";
  const applicationId = record ? getExtra(record, "application_id") || record.refNumber || "" : "";
  const applicationDate = record ? getExtra(record, "application_date") || record.issueDate || "" : "";
  const employerName = record ? getExtra(record, "employer_name") : "";
  const category = record ? getExtra(record, "category") || record.visaType || "" : "";
  const visaGrantNumber = record ? getExtra(record, "visa_grant_number") || record.visaNumber || "" : "";
  const visaGrantDate = record ? getExtra(record, "visa_grant_date") || record.issueDate || "" : "";
  const visaValidity = record ? getExtra(record, "visa_validity") || record.expireDate || "" : "";
  const status = record ? record.status || "GRANTED" : "";
  const isExpired = ["expired", "cancelled"].includes(status.toLowerCase());
  const photoUrl = record ? getImgUrl(record.applicantImage) : "";

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/montenegro?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="me-root">
      <style>{`
        .me-root { font-family: 'Open Sans', -apple-system, sans-serif; background: #ebf1f7; color: #0f172a; min-height: 100vh; display: flex; flex-direction: column; }
        .me-header { background: #08172c; color: #fff; }
        .me-hin { max-width: 1240px; margin: 0 auto; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
        .me-hleft { display: flex; align-items: center; gap: 16px; }
        .me-hleft img { width: 52px; height: auto; }
        .me-nav { background: #08172c; border-top: 1px solid rgba(255,255,255,.1); }
        .me-nin { max-width: 1240px; margin: 0 auto; padding: 0 24px; display: flex; gap: 26px; font-size: 14px; font-weight: 600; color: #e2e8f0; }
        .me-nin span { padding: 13px 0; position: relative; }
        .me-nin span.active { color: #fff; font-weight: 700; border-bottom: 3px solid #38bdf8; }
        .me-main { max-width: 1240px; margin: 32px auto 60px; padding: 0 24px; flex: 1; width: 100%; }
        .me-grid { display: grid; grid-template-columns: 420px 1fr; gap: 28px; align-items: start; }
        .me-inst { background: #eaf2fb; border: 1px solid #cbe0f5; border-radius: 8px; padding: 26px; }
        .me-inst h2 { font-size: 18px; font-weight: 800; color: #0b2545; margin-bottom: 10px; }
        .me-inst li { list-style: none; font-size: 13px; color: #334155; margin-bottom: 9px; padding-left: 14px; position: relative; }
        .me-inst li::before { content: '•'; position: absolute; left: 0; color: #0b2545; font-weight: 700; }
        .me-fcard { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 28px 32px; box-shadow: 0 4px 18px rgba(0,0,0,.03); }
        .me-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .me-fg label { font-size: 13px; font-weight: 700; color: #1e293b; }
        .me-inp { width: 100%; padding: 11px 14px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 13.5px; background: #f8fafc; }
        .me-cap { background: #e2e8f0; padding: 8px 18px; border-radius: 4px; font-family: monospace; font-weight: 900; font-size: 18px; letter-spacing: 5px; font-style: italic; border: 1px solid #cbd5e1; }
        .me-btn { background: #0b2545; color: #fff; border: none; padding: 10px 30px; border-radius: 4px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .me-rcard { background: #fff; border-radius: 12px; border: 1px solid #cbd5e1; box-shadow: 0 8px 25px rgba(0,0,0,.05); overflow: hidden; }
        .me-rhead { background: linear-gradient(135deg, #0b2545 0%, #1e3a8a 100%); color: #fff; padding: 24px 30px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        .me-badge { padding: 7px 18px; border-radius: 30px; font-size: 13.5px; font-weight: 800; border: 1.5px solid #10b981; color: #10b981; background: rgba(16,185,129,.15); }
        .me-badge.bad { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,.15); }
        .me-rbody { padding: 30px; }
        .me-prow { display: flex; gap: 26px; align-items: center; padding-bottom: 24px; border-bottom: 1px solid #e2e8f0; margin-bottom: 26px; flex-wrap: wrap; }
        .me-photo { width: 120px; height: 150px; border-radius: 8px; border: 2px solid #cbd5e1; object-fit: cover; background: #f1f5f9; }
        .me-igrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }
        .me-ibox { background: #f8fafc; padding: 14px 18px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .me-ilbl { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
        .me-ival { font-size: 14.5px; font-weight: 800; color: #0b2545; word-break: break-word; }
        .me-footer { background: #08172c; color: #cbd5e1; padding: 18px; text-align: center; font-size: 13px; margin-top: auto; }
        @media (max-width: 960px) { .me-grid, .me-igrid { grid-template-columns: 1fr; } }
      `}</style>

      <header className="me-header">
        <div className="me-hin">
          <div className="me-hleft">
            <img src="/images/montenegro/logo.png" alt="Coat of Arms of Montenegro" />
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Ministarstvo vanjskih poslova Crne Gore</div>
              <div style={{ fontSize: 13.5, color: "#93c5fd" }}>Ministry of Foreign Affairs of Montenegro</div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 2, lineHeight: 0.9 }}>VISA</div>
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 3, color: "#93c5fd" }}>MONTENEGRO</div>
          </div>
        </div>
        <nav className="me-nav">
          <div className="me-nin">
            <span>Home</span>
            <span className="active">Visa Status Check</span>
            <span>FAQ</span>
            <span>Contact Us</span>
          </div>
        </nav>
      </header>

      <main className="me-main">
        {!record ? (
          <div className="me-grid">
            <div className="me-inst">
              <h2>Instructions</h2>
              <p style={{ fontSize: 13.5, color: "#475569", marginBottom: 14 }}>
                Use this portal to check the status and authenticity of a Montenegro electronic
                visa.
              </p>
              <ul>
                <li>Enter your Passport / Travel Document Number or Visa Grant Number.</li>
                <li>Enter the captcha security code shown in the box.</li>
                <li>Click Check Status to view official verification details.</li>
              </ul>
            </div>

            <div className="me-fcard">
              <h2 style={{ fontSize: 19, fontWeight: 800, color: "#0b2545", marginBottom: 18 }}>
                Check Visa Application Status
              </h2>
              {searched && !loading && errorMsg && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 12, borderRadius: 6, marginBottom: 16, fontSize: 13.5 }}>
                  {errorMsg}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="me-fg">
                  <label htmlFor="me-kw">Visa Grant Number / Application ID</label>
                  <input id="me-kw" className="me-inp" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Grant No. or Application ID" />
                </div>
                <div className="me-fg">
                  <label htmlFor="me-p">Passport / Travel Document Number</label>
                  <input id="me-p" className="me-inp" value={passport} onChange={(e) => setPassport(e.target.value)} placeholder="e.g. A12345678" />
                </div>
                <div className="me-fg">
                  <label htmlFor="me-dob">Date of Birth</label>
                  <input id="me-dob" type="date" className="me-inp" value={dob} onChange={(e) => setDob(e.target.value)} />
                </div>
                <div className="me-fg">
                  <label htmlFor="me-cap">Security Code</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <span className="me-cap">{captchaCode}</span>
                    <button
                      type="button"
                      onClick={() => setCaptchaCode(makeCaptcha())}
                      style={{ background: "#1e3a8a", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 4, fontWeight: 700, cursor: "pointer" }}
                    >
                      Refresh
                    </button>
                  </div>
                  <input id="me-cap" className="me-inp" value={captchaInput} onChange={(e) => setCaptchaInput(e.target.value)} placeholder="Enter security code" required style={{ marginTop: 6 }} />
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <button type="submit" className="me-btn" disabled={loading}>
                    {loading ? "Checking..." : "Check Status"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKeyword("");
                      setPassport("");
                      setDob("");
                      setCaptchaInput("");
                      setErrorMsg("");
                    }}
                    style={{ background: "#8a99ad", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 4, fontWeight: 700, cursor: "pointer" }}
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="me-rcard">
            <div className="me-rhead">
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>Government of Montenegro &mdash; Verified E-Visa Record</h2>
                <p style={{ fontSize: 13.5, color: "#93c5fd" }}>Ministry of Foreign Affairs of Montenegro</p>
              </div>
              <div className={`me-badge ${isExpired ? "bad" : ""}`}>
                {status.toLowerCase() === "active" ? "GRANTED" : status.toUpperCase()}
              </div>
            </div>
            <div className="me-rbody">
              <div className="me-prow">
                {photoUrl ? (
                  <img src={photoUrl} className="me-photo" alt="Applicant" />
                ) : (
                  <div className="me-photo" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontSize: 12, fontWeight: 700 }}>
                    No Photo
                  </div>
                )}
                <div>
                  <h3 style={{ fontSize: 24, fontWeight: 900, color: "#0b2545", marginBottom: 6 }}>
                    {fullName.toUpperCase()}
                  </h3>
                  <div style={{ fontSize: 14, color: "#475569", fontWeight: 600 }}>
                    Passport No: <strong style={{ color: "#0b2545" }}>{recPass}</strong> | Nationality: <strong>{nationality.toUpperCase()}</strong>
                  </div>
                </div>
              </div>

              <div className="me-igrid">
                {([
                  ["Surname (Prezime)", surname.toUpperCase(), undefined],
                  ["Given Name(s) (Ime)", givenNames.toUpperCase(), undefined],
                  ["Date of Birth", dateOfBirth, undefined],
                  ["Sex (Pol)", sex.toUpperCase(), undefined],
                  ["Nationality", nationality.toUpperCase(), undefined],
                  ["Travel Document Number", recPass, "#2563eb"],
                  ["Application ID", applicationId, undefined],
                  ["Date of Application", applicationDate, undefined],
                  ["E-Visa Grant Number", visaGrantNumber, "#2563eb"],
                  ["E-Visa Grant Date", visaGrantDate, undefined],
                ] as [string, string, string | undefined][])
                  .filter(([, val]) => hasValue(val))
                  .map(([lbl, val, color]) => (
                    <div key={lbl} className="me-ibox">
                      <div className="me-ilbl">{lbl}</div>
                      <div className="me-ival" style={color ? { color } : undefined}>{val}</div>
                    </div>
                  ))}
                <div className="me-ibox"><div className="me-ilbl">Employer (Poslodavac)</div><div className="me-ival">{employerName.toUpperCase()}</div></div>
                <div className="me-ibox"><div className="me-ilbl">Category / Validity</div><div className="me-ival" style={{ color: "#10b981" }}>{category} &bull; {visaValidity}</div></div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", padding: 18, borderRadius: 8, border: "1px solid #e2e8f0", flexWrap: "wrap", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {qrUrl && <img src={qrUrl} alt="QR" style={{ width: 86, height: 86, border: "1px solid #cbd5e1", padding: 3, background: "#fff" }} />}
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#0b2545" }}>Verified via Government of Montenegro eVisa Portal</div>
                    <div style={{ fontSize: 12.5, color: "#64748b" }}>Status: {status}</div>
                  </div>
                </div>
                <button type="button" className="me-btn" onClick={() => { setRecord(null); setSearched(false); }}>
                  Return to Status Check
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="me-footer">
        &copy; Government of Montenegro &mdash; eVisa Portal {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export function MontenegroVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MontenegroVerifyInner {...props} />
    </Suspense>
  );
}
