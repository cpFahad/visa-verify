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

function fmtDate(val: string, short = false): string {
  const s = val.trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, "0");
  if (short) return `${dd}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
  return `${dd}-${d.toLocaleDateString("en-GB", { month: "short" })}-${d.getFullYear()}`;
}

function PortugalVerifyInner({ categorySlug = "portugal" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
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
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMessage("No Portugal visa found for this number.");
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
    if (!keyword.trim()) return;
    void runSearch({ q: keyword.trim() });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/portugal?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Visa Number", record.visaNumber || getExtra(record, "visaNumber") || "-"],
        ["Reference Number", record.refNumber || getExtra(record, "refNumber", "boxNumber") || "-"],
        ["Full Name", record.fullName || getExtra(record, "name", "fullName") || "-"],
        ["Passport Number", record.passportNumber || getExtra(record, "passportNumber", "passportNo") || "-"],
        ["Nationality", record.nationality || "-"],
        ["Visa Type", record.visaType || "-"],
        ["Issue Date", fmtDate(record.issueDate || getExtra(record, "issueDate"))],
        ["Valid From", fmtDate(getExtra(record, "validFrom", "valid_from"))],
        ["Valid Until", fmtDate(record.expireDate || getExtra(record, "validUntil", "valid_until"))],
        ["Place Of Issue", getExtra(record, "issuedIn", "placeOfIssue", "place_of_issue") || "-"],
        ["Entries", getExtra(record, "entries", "numberOfEntries", "ofEntry") || "-"],
        ["Duration Of Stay", getExtra(record, "durationOfStay", "periodOfStayDays", "validityDays") || "-"],
        ["Remarks", getExtra(record, "remarksText", "remarks") || "-"],
      ]
    : [];

  return (
    <div className="pt-root">
      <style>{`
        .pt-root { background: radial-gradient(circle at 90% 10%, #f8eef1 0, #fff 35%); color: #101114; font-family: 'Manrope', system-ui, sans-serif; min-height: 100vh; }
        .pt-header { background: #8f0b22; color: #fff; }
        .pt-hin { padding: 22px 18px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; }
        .pt-crest { width: 124px; height: 124px; border-radius: 50%; overflow: hidden; border: 2px solid #fff; background: #fff; }
        .pt-crest img { width: 100%; height: 100%; object-fit: cover; }
        .pt-title { margin: 0; font-family: Georgia, serif; font-size: 2.2rem; }
        .pt-page { max-width: 1060px; margin: 32px auto; padding: 0 18px 40px; }
        .pt-err { max-width: 740px; margin: 0 auto 18px; border: 1px solid #efc7d0; background: #fff5f7; color: #8f0b22; border-radius: 12px; padding: 12px 14px; font-weight: 600; }
        .pt-scard { max-width: 740px; margin: 0 auto; background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; padding: 26px; box-shadow: 0 12px 32px rgba(14,16,20,.06); }
        .pt-iwrap { display: flex; align-items: center; gap: 10px; border: 2px solid #c8ccd4; border-radius: 14px; padding: 8px 12px; margin: 16px 0 14px; }
        .pt-iwrap input { flex: 1; border: none; padding: 10px 6px; font-size: 1rem; outline: none; }
        .pt-vbtn { border: none; border-radius: 11px; padding: 14px 22px; font-weight: 800; font-size: .95rem; background: linear-gradient(180deg, #d3183b, #b40f2c); color: #fff; cursor: pointer; width: 100%; }
        .pt-rcard { background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; box-shadow: 0 20px 45px rgba(14,16,20,.09); overflow: hidden; }
        .pt-banner { padding: 22px; text-align: center; border-bottom: 1px solid #e3e4e8; }
        .pt-ok { width: 72px; height: 72px; margin: 0 auto 10px; border-radius: 50%; background: #2db24a; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 36px; }
        .pt-left { border-bottom: 1px solid #e3e4e8; padding: 22px; background: #fff7f9; }
        .pt-photo { width: 100%; max-width: 210px; margin: 0 auto; aspect-ratio: 3 / 4; border-radius: 14px; border: 1px solid #d8dbe2; overflow: hidden; background: #f3f4f7; display: flex; align-items: center; justify-content: center; }
        .pt-photo img { width: 100%; height: 100%; object-fit: cover; }
        .pt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; padding: 24px; }
        .pt-detail { border-bottom: 1px dashed #dde0e7; padding-bottom: 10px; }
        .pt-lbl { display: block; color: #505560; font-size: .78rem; font-weight: 700; text-transform: uppercase; margin-bottom: 4px; }
        .pt-val { display: block; color: #17181d; font-size: .98rem; font-weight: 700; overflow-wrap: anywhere; }
        .pt-pv { display: none; }
        .pt-pv-canvas { position: relative; width: 670px; height: 458px; background-image: linear-gradient(0deg, rgba(255,255,255,.2), rgba(255,255,255,.2)), url('/images/portugal/best-putogal-visa.png'); background-size: cover; background-position: center; margin: 0 auto; overflow: hidden; }
        .pt-pvo { position: absolute; color: #5a5252; font-weight: 700; font-family: monospace; font-size: 16px; }
        @media (max-width: 680px) { .pt-grid { grid-template-columns: 1fr; } .pt-title { font-size: 1.75rem; } }
        @media print { .pt-header, .pt-rcard, .pt-acts { display: none !important; } .pt-pv { display: block !important; } }
      `}</style>

      <header className="pt-header">
        <div className="pt-hin">
          <span className="pt-crest">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Flag_of_Portugal.svg/240px-Flag_of_Portugal.svg.png"
              alt="Portugal Flag"
            />
          </span>
          <h1 className="pt-title">Republic of Portugal</h1>
          <p style={{ margin: 0, fontWeight: 600 }}>Visa Verification System</p>
        </div>
      </header>

      <main className="pt-page">
        {searched && !loading && errorMessage && <div className="pt-err">{errorMessage}</div>}
        {!record ? (
          <section className="pt-scard">
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: 6 }}>
              Verify Portugal Visa Record
            </h2>
            <p style={{ color: "#3f434b", fontSize: ".95rem" }}>
              Enter Passport Number, Reference Number, or Visa Number to retrieve official
              verification details.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="pt-iwrap">
                <input
                  type="text"
                  placeholder="Passport Number or Reference Number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="pt-vbtn" disabled={loading}>
                {loading ? "VERIFYING..." : "VERIFY VISA"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="pt-rcard">
              <div className="pt-banner">
                <div className="pt-ok">&#10003;</div>
                <h2 style={{ margin: 0, color: "#1a8d3f", fontSize: "1.75rem", fontWeight: 800 }}>
                  Visa Verified
                </h2>
              </div>
              <div className="pt-acts" style={{ display: "flex", justifyContent: "center", gap: 10, padding: 14, borderBottom: "1px solid #e3e4e8" }}>
                <button type="button" onClick={() => { setRecord(null); setSearched(false); }} style={{ padding: "9px 16px", borderRadius: 10, border: "1px solid #cbd5e1", background: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Search Again
                </button>
                <button type="button" onClick={() => window.print()} style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: "#8f0b22", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Print / Save PDF
                </button>
              </div>
              <aside className="pt-left">
                <div className="pt-photo">
                  {photoUrl ? <img src={photoUrl} alt="Applicant" /> : <span style={{ color: "#64748b", fontSize: 13 }}>No Photo</span>}
                </div>
              </aside>
              <div className="pt-grid">
                {fields
                  .filter(([, val]) => hasValue(val))
                  .map(([lbl, val]) => (
                    <div key={lbl} className="pt-detail">
                      <span className="pt-lbl">{lbl}</span>
                      <span className="pt-val">{val}</span>
                    </div>
                  ))}
              </div>
            </section>

            <section className="pt-pv">
              <div className="pt-pv-canvas">
                <div className="pt-pvo" style={{ top: "20%", left: "32%" }}>{fmtDate(record.issueDate || "", true)}</div>
                <div className="pt-pvo" style={{ top: "18%", left: "68%" }}>{fmtDate(getExtra(record, "validFrom"), true)}</div>
                <div className="pt-pvo" style={{ top: "46%", left: "32%" }}>{fmtDate(record.expireDate || "", true)}</div>
                <div className="pt-pvo" style={{ top: "28%", left: "38%" }}>{record.visaType || ""}</div>
                <div className="pt-pvo" style={{ top: "29%", left: "61%" }}>{getExtra(record, "entries", "ofEntry")}</div>
                <div className="pt-pvo" style={{ top: "29%", right: "10%" }}>{getExtra(record, "durationOfStay", "validityDays")}</div>
                <div className="pt-pvo" style={{ top: "35%", left: "38%" }}>{getExtra(record, "issuedIn", "placeOfIssue")}</div>
                <div className="pt-pvo" style={{ top: "2%", right: "2%", fontSize: 20 }}>{getExtra(record, "boxNumber") || record.refNumber || ""}</div>
                <div className="pt-pvo" style={{ top: "45%", left: "67%" }}>{record.passportNumber || ""}</div>
                <div className="pt-pvo" style={{ top: "52%", left: "40%" }}>{record.fullName || ""}</div>
                {photoUrl && <img src={photoUrl} alt="Applicant" style={{ position: "absolute", top: "25%", left: "1.5%", width: 160, height: 200, objectFit: "cover", opacity: 0.9 }} />}
                {qrUrl && <img src={qrUrl} alt="QR" style={{ position: "absolute", width: 92, height: 92, right: "4%", bottom: "5%", background: "#fff", border: "1px solid #d4d6dc", padding: 3 }} />}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export function PortugalVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <PortugalVerifyInner {...props} />
    </Suspense>
  );
}
