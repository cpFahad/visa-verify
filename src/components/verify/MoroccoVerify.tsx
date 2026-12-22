"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";
import JsBarcode from "jsbarcode";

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
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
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

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s || s === "-") return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${d.getFullYear()}`;
}

function MoroccoVerifyInner({ categorySlug = "morocco" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [passport, setPassport] = useState("");
  const [sticker, setSticker] = useState("");
  const [captchaCode, setCaptchaCode] = useState("Ma5Kp9");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  useEffect(() => {
    setCaptchaCode(makeCaptcha());
  }, []);

  useEffect(() => {
    if (record && barcodeRef.current) {
      const val = record.visaNumber || getExtra(record, "evisa_no") || record.passportNumber || "MOR";
      try {
        JsBarcode(barcodeRef.current, val, {
          format: "CODE128",
          displayValue: false,
          height: 44,
          margin: 0,
        });
      } catch {
        // ignore
      }
    }
  }, [record]);

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setErrorMsg("");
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
        setErrorMsg("No Morocco eVisa found matching Passport Number or Sticker / Visa Number.");
      }
    } catch {
      setErrorMsg("Server error encountered. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("p") || searchParams.get("passport") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (p) {
      setPassport(p);
      void runSearch({ q: p });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = captchaInput.trim().toUpperCase() === captchaCode.toUpperCase();
    setCaptchaCode(makeCaptcha());
    setCaptchaInput("");
    if (!ok) {
      setErrorMsg("Invalid captcha code. Please try again.");
      return;
    }
    const q = passport.trim() || sticker.trim();
    if (!q) return;
    void runSearch({ q });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const evisaNo = record ? record.visaNumber || getExtra(record, "evisa_no") || "-" : "";
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/morocco?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="ma-root">
      <style>{`
        .ma-root { font-family: 'Open Sans', -apple-system, sans-serif; background: #fff; color: #222; min-height: 100vh; display: flex; flex-direction: column; }
        .ma-header { background: #fff; border-bottom: 1px solid #eaeaea; position: sticky; top: 0; z-index: 99; }
        .ma-hin { max-width: 1240px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; }
        .ma-logo { display: flex; align-items: center; gap: 8px; }
        .ma-licon { width: 38px; height: 38px; background: linear-gradient(135deg, #c1272d 0%, #006233 100%); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 20px; }
        .ma-ltxt { font-size: 25px; font-weight: 800; color: #222; }
        .ma-ltxt span { color: #5cb85c; }
        .ma-hero { background: linear-gradient(135deg, #f9fbfd 0%, #eef5f0 100%); padding: 54px 20px 64px; }
        .ma-hcont { max-width: 1120px; margin: 0 auto; }
        .ma-htitle { font-size: clamp(24px, 3.6vw, 34px); font-weight: 800; color: #1a202c; margin-bottom: 10px; }
        .ma-wbox { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 8px 28px rgba(0,0,0,.07); margin-top: 26px; }
        .ma-wrow { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; align-items: end; }
        .ma-lbl { display: block; font-size: 12px; font-weight: 700; color: #4a5568; margin-bottom: 6px; }
        .ma-inp { width: 100%; height: 42px; padding: 0 12px; border: 1px solid #cbd5e0; border-radius: 6px; font-size: 14px; }
        .ma-cap { background: #edf2f7; border: 1px solid #cbd5e0; padding: 6px 12px; border-radius: 6px; font-family: monospace; font-size: 17px; font-weight: 800; letter-spacing: 3px; cursor: pointer; }
        .ma-btn { background: #5cb85c; color: #fff; border: none; height: 42px; padding: 0 24px; border-radius: 6px; font-size: 14.5px; font-weight: 700; cursor: pointer; }
        .ma-res { max-width: 860px; margin: 34px auto; padding: 0 16px; width: 100%; }
        .ma-doc { background: #fff; border: 2px solid #006233; border-radius: 10px; padding: 28px; box-shadow: 0 12px 32px rgba(0,0,0,.08); }
        .ma-dhead { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #c1272d; padding-bottom: 16px; margin-bottom: 22px; flex-wrap: wrap; gap: 12px; }
        .ma-dbody { display: grid; grid-template-columns: 1fr 190px; gap: 24px; }
        .ma-dgrid { display: grid; grid-template-columns: 165px 1fr; gap: 10px 14px; font-size: 14px; }
        .ma-footer { background: #1a202c; color: #a0aec0; padding: 28px 20px; text-align: center; font-size: 13px; margin-top: auto; }
        @media (max-width: 720px) { .ma-dbody { grid-template-columns: 1fr; } .ma-dgrid { grid-template-columns: 130px 1fr; } }
        @media print { .ma-header, .ma-acts, .ma-footer { display: none !important; } .ma-doc { box-shadow: none; } }
      `}</style>

      <header className="ma-header">
        <div className="ma-hin">
          <div className="ma-logo">
            <div className="ma-licon">V</div>
            <div className="ma-ltxt">Visa<span>HQ</span></div>
          </div>
          <span style={{ background: "#5cb85c", color: "#fff", padding: "7px 16px", borderRadius: 6, fontSize: 13, fontWeight: 700 }}>
            Morocco eVisa Verify
          </span>
        </div>
      </header>

      {!record ? (
        <main style={{ flex: 1 }}>
          <section className="ma-hero">
            <div className="ma-hcont">
              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 10 }}>
                <svg width="46" height="30" viewBox="0 0 900 600">
                  <rect width="900" height="600" fill="#c1272d" />
                  <polygon points="450,180 485,288 599,288 507,355 542,462 450,395 358,462 393,355 301,288 415,288" fill="none" stroke="#006233" strokeWidth="14" />
                </svg>
                <h1 className="ma-htitle">Verify Morocco eVisa Authenticity</h1>
              </div>
              <p style={{ color: "#4a5568", fontSize: 15 }}>
                Check the official authenticity and current status of your Kingdom of Morocco eVisa.
              </p>

              <div className="ma-wbox">
                {errorMsg && (
                  <div style={{ background: "#fee2e2", border: "1px solid #f87171", color: "#991b1b", padding: 12, borderRadius: 6, marginBottom: 14, fontWeight: 600 }}>
                    {errorMsg}
                  </div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="ma-wrow">
                    <div>
                      <label className="ma-lbl" htmlFor="ma-p">Passport Number *</label>
                      <input id="ma-p" className="ma-inp" value={passport} onChange={(e) => setPassport(e.target.value)} placeholder="e.g. A01234567" required />
                    </div>
                    <div>
                      <label className="ma-lbl" htmlFor="ma-s">Sticker / Visa No</label>
                      <input id="ma-s" className="ma-inp" value={sticker} onChange={(e) => setSticker(e.target.value)} placeholder="e.g. MOR123456" />
                    </div>
                    <div>
                      <label className="ma-lbl" htmlFor="ma-c">Captcha *</label>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span className="ma-cap" onClick={() => setCaptchaCode(makeCaptcha())} title="Refresh">{captchaCode}</span>
                        <input id="ma-c" className="ma-inp" value={captchaInput} onChange={(e) => setCaptchaInput(e.target.value)} placeholder="Code" required style={{ width: 90 }} />
                      </div>
                    </div>
                    <button type="submit" className="ma-btn" disabled={loading}>
                      {loading ? "Checking..." : "Verify Visa"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>

          <section style={{ maxWidth: 1120, margin: "40px auto", padding: "0 20px" }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>Morocco Visa Types</h2>
            <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 8 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead style={{ background: "#f7fafc" }}>
                  <tr>
                    <th style={{ padding: 12, textAlign: "left" }}>Visa Type</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Max Stay</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Validity</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Processing</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Entry Type</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderTop: "1px solid #e2e8f0" }}>
                    <td style={{ padding: 12 }}><strong>Tourist E-visa</strong></td>
                    <td style={{ padding: 12 }}>Up to 30 Days</td>
                    <td style={{ padding: 12 }}>180 Days</td>
                    <td style={{ padding: 12 }}>3 - 5 Business Days</td>
                    <td style={{ padding: 12 }}>Single Entry</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </main>
      ) : (
        <main className="ma-res" style={{ flex: 1 }}>
          <div className="ma-acts" style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setRecord(null)} style={{ padding: "9px 16px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", fontWeight: 700, cursor: "pointer" }}>
              &larr; Back to Verification Search
            </button>
            <button type="button" onClick={() => window.print()} style={{ padding: "9px 16px", borderRadius: 6, border: "none", background: "#006233", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Print / Save PDF
            </button>
          </div>
          <div className="ma-doc">
            <div className="ma-dhead">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="52" height="52" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="#006233" />
                  <polygon points="50,15 58,38 82,38 63,52 70,75 50,60 30,75 37,52 18,38 42,38" fill="#c1272d" stroke="#fff" strokeWidth="2" />
                </svg>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, color: "#006233" }}>Royaume du Maroc</h2>
                  <p style={{ fontSize: 12.5, color: "#4a5568" }}>Minist&egrave;re des Affaires &Eacute;trang&egrave;res &bull; Kingdom of Morocco</p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: "#c1272d" }}>e-Visa Maroc</h1>
                <span style={{ background: "#dcfce7", color: "#166534", fontSize: 12, fontWeight: 800, padding: "4px 12px", borderRadius: 999 }}>VALID</span>
              </div>
            </div>

            <div className="ma-dbody">
              <div className="ma-dgrid">
                {([
                  ["eVISA Number", evisaNo],
                  ["Reference No", record.refNumber || getExtra(record, "reference_no")],
                  ["Full Name", record.fullName],
                  ["Passport Number", record.passportNumber],
                  ["Passport Expiry", fmtDate(getExtra(record, "passport_valid_until", "travel_doc_expiry"))],
                  ["Date of Birth", fmtDate(getExtra(record, "birthdate", "birthday", "dob"))],
                  ["Nationality", record.nationality],
                  ["Visa Type", record.visaType || "TOURIST E-VISA"],
                  ["Entries", getExtra(record, "number_of_entries", "entries") || "SINGLE ENTRY"],
                  ["Valid From", fmtDate(record.issueDate || getExtra(record, "valid_from"))],
                  ["Valid Until", fmtDate(record.expireDate || getExtra(record, "valid_until"))],
                ] as [string, string | undefined][])
                  .filter(([, val]) => hasValue(val))
                  .map(([lbl, val]) => (
                    <div key={lbl} style={{ display: "contents" }}>
                      <strong>{lbl}:</strong><span>{val}</span>
                    </div>
                  ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, borderLeft: "1px dashed #cbd5e0", paddingLeft: 18 }}>
                {photoUrl ? (
                  <img src={photoUrl} alt="Applicant" style={{ width: 130, height: 158, objectFit: "cover", border: "1px solid #cbd5e0", borderRadius: 6 }} />
                ) : (
                  <div style={{ width: 130, height: 158, background: "#f1f5f9", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>&#128100;</div>
                )}
                {qrUrl && <img src={qrUrl} alt="QR" style={{ width: 118, height: 118, border: "1px solid #e2e8f0", padding: 3 }} />}
              </div>
            </div>

            <div style={{ textAlign: "center", marginTop: 22, paddingTop: 16, borderTop: "1px solid #e2e8f0" }}>
              <svg ref={barcodeRef} style={{ maxWidth: 260 }} />
              <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>{evisaNo}</div>
            </div>
            <div style={{ marginTop: 16, background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: 12, fontSize: 12, color: "#4a5568" }}>
              <strong>OFFICIAL DISCLAIMER:</strong> This electronic visa grants permission to travel
              to the Kingdom of Morocco. Final entry decision rests with Moroccan Immigration
              authorities at the port of entry.
            </div>
          </div>
        </main>
      )}

      <footer className="ma-footer">&copy; {new Date().getFullYear()} VisaHQ. All Rights Reserved.</footer>
    </div>
  );
}

export function MoroccoVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MoroccoVerifyInner {...props} />
    </Suspense>
  );
}
