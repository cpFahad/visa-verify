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

const ITALY_APPLICANTS_SIDE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 110'%3E%3Crect width='160' height='110' fill='%23f3f4f7'/%3E%3Ccircle cx='52' cy='40' r='18' fill='%23cfd3db'/%3E%3Ccircle cx='108' cy='42' r='18' fill='%23cfd3db'/%3E%3Crect x='28' y='60' width='48' height='34' rx='8' fill='%23b4bcc9'/%3E%3Crect x='84' y='62' width='48' height='32' rx='8' fill='%23b4bcc9'/%3E%3Crect x='63' y='64' width='34' height='16' rx='3' fill='%23009246'/%3E%3C/svg%3E";

function getExtra(rec: VerifyRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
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
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, "0");
  if (short) {
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}-${mm}-${d.getFullYear()}`;
  }
  const mon = d.toLocaleDateString("en-GB", { month: "short" });
  return `${dd}-${mon}-${d.getFullYear()}`;
}

function getStatusMeta(status?: string): { label: string; cls: string } {
  const raw = (status || "").trim();
  const value = raw.toLowerCase();
  if (["approved", "active", "verified", "success"].includes(value)) {
    return { label: "Approved", cls: "it-status-approved" };
  }
  if (["pending", "processing", "in-review", "in review"].includes(value)) {
    return { label: "Pending", cls: "it-status-pending" };
  }
  if (["rejected", "declined", "denied", "invalid"].includes(value)) {
    return { label: "Rejected", cls: "it-status-rejected" };
  }
  if (!raw) return { label: "Pending", cls: "it-status-pending" };
  return {
    label: raw.charAt(0).toUpperCase() + raw.slice(1),
    cls: "it-status-pending",
  };
}

function ItalyVerifyInner({
  categorySlug = "italy",
}: {
  categorySlug?: string;
}) {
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
        setErrorMessage(
          json?.message || "No Italy visa found for this number."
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
    if (!keyword.trim()) return;
    void runSearch({ q: keyword.trim() });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const statusMeta = getStatusMeta(record?.status);
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/italy?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Visa Number", record.visaNumber || getExtra(record, "visaNumber")],
        [
          "Reference Number",
          record.refNumber ||
            getExtra(record, "refNumber", "boxNumber", "bxNumber"),
        ],
        ["Full Name", record.fullName || getExtra(record, "name", "fullName")],
        [
          "Passport Number",
          record.passportNumber ||
            getExtra(record, "passportNumber", "passportNo"),
        ],
        ["Nationality", record.nationality || getExtra(record, "nationality")],
        ["Visa Type", record.visaType || getExtra(record, "visaType")],
        [
          "Issue Date",
          fmtDate(record.issueDate || getExtra(record, "issueDate")),
        ],
        ["Valid From", fmtDate(getExtra(record, "validFrom", "valid_from"))],
        [
          "Valid Until",
          fmtDate(
            record.expireDate || getExtra(record, "validUntil", "valid_until")
          ),
        ],
        [
          "Place Of Issue",
          getExtra(
            record,
            "location",
            "issuedIn",
            "placeOfIssue",
            "place_of_issue"
          ),
        ],
        ["Entries", getExtra(record, "entries", "numberOfEntries", "ofEntry")],
        [
          "Duration Of Stay",
          getExtra(
            record,
            "durationOfStay",
            "periodOfStayDays",
            "validityDays"
          ),
        ],
        [
          "Remarks",
          getExtra(record, "remarksText", "remarks", "lavSubordinato"),
        ],
      ]
    : [];

  return (
    <div className="it-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Merriweather:wght@700&display=swap');

        .it-root * { box-sizing: border-box; }
        .it-root {
          margin: 0;
          background:
            radial-gradient(circle at 12% 8%, rgba(0, 146, 70, 0.08) 0, transparent 34%),
            radial-gradient(circle at 90% 10%, rgba(206, 43, 55, 0.07) 0, transparent 32%),
            #f7faf8;
          color: #101814;
          font-family: 'Manrope', system-ui, sans-serif;
          min-height: 100vh;
        }
        .it-header {
          background: linear-gradient(135deg, #004d25 0%, #006837 58%, #0c5d36 100%);
          border-bottom: 1px solid #003a1c;
          box-shadow: 0 6px 24px rgba(0, 61, 31, 0.16);
        }
        .it-header-in {
          max-width: 1100px;
          margin: 0 auto;
          padding: 24px 18px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          gap: 14px;
        }
        .it-crest {
          width: 132px;
          height: 132px;
          margin: 0 auto;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid rgba(247, 220, 121, 0.85);
          background: #003d1f;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
        }
        .it-crest img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }
        .it-title-block { flex: 1; text-align: center; }
        .it-eyebrow {
          margin: 0 0 6px;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #f7dc79;
        }
        .it-title {
          margin: 0;
          font-family: 'Merriweather', Georgia, serif;
          font-size: 2.35rem;
          line-height: 1.18;
          color: #ffffff;
        }
        .it-sub {
          margin: 6px 0 0;
          font-size: 1.12rem;
          font-weight: 700;
          color: #e6f4ec;
        }
        .it-header-spacer { display: none; }
        .it-accent {
          height: 6px;
          background: linear-gradient(90deg, #009246 0%, #009246 33.33%, #ffffff 33.33%, #ffffff 66.66%, #ce2b37 66.66%, #ce2b37 100%);
        }
        .it-page { max-width: 1100px; margin: 34px auto; padding: 0 18px 40px; }
        .it-err {
          margin: 0 auto 18px;
          max-width: 760px;
          border: 1px solid #efb8bd;
          background: #fff3f4;
          color: #a61b26;
          border-radius: 12px;
          padding: 12px 15px;
          font-weight: 700;
        }
        .it-scard {
          max-width: 760px;
          margin: 0 auto;
          background: #ffffff;
          border: 1px solid #d7e5dc;
          border-top: 4px solid #009246;
          border-radius: 18px;
          padding: 28px;
          box-shadow: 0 16px 38px rgba(0, 77, 37, 0.08);
        }
        .it-stitle { margin: 0; font-size: 1.3rem; font-weight: 800; color: #0b2416; }
        .it-snote { margin: 6px 0 18px; color: #405248; font-size: 0.96rem; }
        .it-iwrap {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 10px;
          border: 2px solid #c2d4c9;
          border-radius: 16px;
          padding: 8px 10px;
          background: #ffffff;
          margin-bottom: 14px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .it-iwrap:focus-within {
          border-color: #009246;
          box-shadow: 0 0 0 3px rgba(0, 146, 70, 0.16);
        }
        .it-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #e7f4ec;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #006837;
          flex-shrink: 0;
        }
        .it-side-img {
          width: 64px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid #d4dcd7;
          background: #f3f6f4;
          flex-shrink: 0;
        }
        .it-side-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .it-input {
          width: 100%;
          border: none;
          padding: 12px 8px;
          font-size: 1rem;
          outline: none;
          background: transparent;
          color: #101814;
        }
        .it-vbtn {
          border: none;
          border-radius: 12px;
          padding: 14px 22px;
          font-weight: 800;
          font-size: 0.96rem;
          letter-spacing: 0.03em;
          background: linear-gradient(180deg, #009246 0%, #006837 100%);
          color: #ffffff;
          cursor: pointer;
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          gap: 9px;
          box-shadow: 0 8px 20px rgba(0, 104, 55, 0.24);
          transition: filter 0.15s ease, transform 0.15s ease;
        }
        .it-vbtn:hover { filter: brightness(1.04); }
        .it-vbtn:disabled { opacity: 0.7; cursor: not-allowed; }
        .it-rcard {
          background: #ffffff;
          border: 1px solid #d7e5dc;
          border-top: 4px solid #009246;
          border-radius: 18px;
          box-shadow: 0 20px 45px rgba(0, 77, 37, 0.1);
          overflow: hidden;
        }
        .it-banner { padding: 22px 20px 12px; text-align: center; }
        .it-okicon {
          width: 74px;
          height: 74px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: #009246;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 22px rgba(0, 146, 70, 0.28);
        }
        .it-oktxt { margin: 0; color: #006837; font-weight: 800; font-size: 1.85rem; }
        .it-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 14px 20px;
          border-top: 1px solid #e3ece6;
          border-bottom: 1px solid #e3ece6;
          background: linear-gradient(120deg, #ffffff 0%, #eff8f2 100%);
          flex-wrap: wrap;
        }
        .it-badge {
          display: inline-flex;
          align-items: center;
          padding: 7px 14px;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .it-status-approved { background: #e3f6ea; color: #006837; border: 1px solid #b5e0c4; }
        .it-status-pending { background: #f3f6f4; color: #1d3528; border: 1px solid #cfdcd4; }
        .it-status-rejected { background: #fdecef; color: #a61b26; border: 1px solid #efc2c7; }
        .it-btn-group { display: flex; gap: 10px; flex-wrap: wrap; }
        .it-abtn {
          border: 1px solid #c5d6cc;
          border-radius: 10px;
          padding: 9px 15px;
          background: #ffffff;
          color: #0b2416;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
        }
        .it-abtn-primary {
          background: #ce2b37;
          border-color: #ce2b37;
          color: #ffffff;
        }
        .it-left {
          border-bottom: 1px solid #e3ece6;
          padding: 22px 18px;
          background: linear-gradient(180deg, #ffffff 0%, #f2faf5 100%);
        }
        .it-photo {
          width: 100%;
          max-width: 215px;
          margin: 0 auto;
          aspect-ratio: 3 / 4;
          border-radius: 14px;
          border: 1px solid #c9dcd0;
          overflow: hidden;
          background: #f3f6f4;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .it-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .it-right { padding: 22px 20px; }
        .it-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; }
        .it-detail { border-bottom: 1px dashed #d3e0d8; padding-bottom: 10px; min-height: 60px; }
        .it-lbl {
          display: block;
          color: #466052;
          font-size: 0.78rem;
          font-weight: 700;
          margin-bottom: 4px;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
        .it-val {
          display: block;
          color: #101f17;
          font-size: 0.98rem;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .it-pv { display: none; }
        .it-pv-canvas {
          position: relative;
          width: 670px;
          height: 458px;
          background-image: linear-gradient(0deg, rgba(255,255,255,.2), rgba(255,255,255,.2)), url('/images/italy/italy-visa-bg.png');
          background-size: cover;
          background-position: center;
          margin: 0 auto;
          overflow: hidden;
        }
        .it-pvo {
          position: absolute;
          color: #5a5252;
          font-weight: 700;
          font-family: "OCR-B", monospace;
          font-size: 16px;
        }
        .it-pv-footer-code {
          position: absolute;
          left: 12%;
          font-size: 26px;
          font-weight: 700;
          color: #756d6d;
          font-family: "OCR-B", monospace;
        }
        @media (max-width: 760px) {
          .it-header-in { flex-direction: column; text-align: center; }
          .it-header-spacer { display: none; }
          .it-crest { width: 108px; height: 108px; }
          .it-title { font-size: 1.85rem; }
          .it-sub { font-size: 1rem; }
        }
        @media (max-width: 680px) {
          .it-grid { grid-template-columns: 1fr; }
        }
        @media print {
          @page { size: A4 portrait; margin: 5mm; }
          .it-header, .it-accent, .it-scard, .it-err, .it-rcard { display: none !important; }
          .it-page { margin: 0; padding: 0; max-width: none; }
          .it-pv { display: block !important; width: 8.27in; margin: 0 auto; }
        }
      `}</style>

      <header className="it-header">
        <div className="it-header-in">
          <span className="it-crest">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/italy/italy-logo.svg" alt="Republic of Italy Emblem" />
          </span>
          <div className="it-title-block">
            <p className="it-eyebrow">Ministero degli Affari Esteri</p>
            <h1 className="it-title">Republic of Italy</h1>
            <p className="it-sub">Visa Verification System</p>
          </div>
          <div className="it-header-spacer" aria-hidden="true" />
        </div>
      </header>
      <div className="it-accent" />

      <main className="it-page">
        {searched && !loading && errorMessage && (
          <div className="it-err">{errorMessage}</div>
        )}

        {!record ? (
          <section className="it-scard">
            <h2 className="it-stitle">Verify Italy Visa Record</h2>
            <p className="it-snote">
              Enter Passport Number or Box Number to retrieve official
              verification details.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="it-iwrap">
                <span className="it-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2H4V6Zm0 4h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Zm3 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm4 0h6v2h-6v-2Z" />
                  </svg>
                </span>
                <input
                  className="it-input"
                  type="text"
                  placeholder="Passport Number or Box Number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
                <span className="it-side-img" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ITALY_APPLICANTS_SIDE_SVG} alt="Applicants" />
                </span>
              </div>
              <button type="submit" className="it-vbtn" disabled={loading}>
                <svg
                  style={{ width: 26, height: 26 }}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M12 2 4 5v6c0 5.2 3.3 9.9 8 11 4.7-1.1 8-5.8 8-11V5l-8-3Zm-1 13-3-3 1.4-1.4L11 12.2l3.6-3.6L16 10l-5 5Z" />
                </svg>
                {loading ? "VERIFYING..." : "VERIFY VISA"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="it-rcard">
              <div className="it-banner">
                <span className="it-okicon">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 7 10 17l-6-6"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 className="it-oktxt">Visa Verified</h2>
              </div>
              <div className="it-actions">
                <span className={`it-badge ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
                <div className="it-btn-group">
                  <button
                    type="button"
                    className="it-abtn"
                    onClick={() => {
                      setRecord(null);
                      setSearched(false);
                      setErrorMessage("");
                    }}
                  >
                    Search Again
                  </button>
                  <button
                    type="button"
                    className="it-abtn it-abtn-primary"
                    onClick={() => window.print()}
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>
              <aside className="it-left">
                <div className="it-photo">
                  {photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={photoUrl} alt="Applicant" />
                  ) : (
                    <div
                      style={{
                        color: "#5c616b",
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      Applicant Photo Unavailable
                    </div>
                  )}
                </div>
              </aside>
              <section className="it-right">
                <div className="it-grid">
                  {fields
                    .filter(([, val]) => hasValue(val))
                    .map(([lbl, val]) => (
                      <div key={lbl} className="it-detail">
                        <span className="it-lbl">{lbl}</span>
                        <span className="it-val">{val}</span>
                      </div>
                    ))}
                </div>
              </section>
            </section>

            <section className="it-pv" aria-hidden="true">
              <div className="it-pv-canvas">
                <div className="it-pvo" style={{ top: "20%", left: "32%" }}>
                  {fmtDate(record.issueDate || "", true)}
                </div>
                <div className="it-pvo" style={{ top: "18%", left: "68%" }}>
                  {fmtDate(getExtra(record, "validFrom", "valid_from"), true)}
                </div>
                <div className="it-pvo" style={{ top: "46%", left: "32%" }}>
                  {fmtDate(record.expireDate || "", true)}
                </div>
                <div className="it-pvo" style={{ top: "28%", left: "38%" }}>
                  {record.visaType || ""}
                </div>
                <div className="it-pvo" style={{ top: "29%", left: "61%" }}>
                  {getExtra(record, "entries", "numberOfEntries", "ofEntry")}
                </div>
                <div className="it-pvo" style={{ top: "29%", right: "10%" }}>
                  {getExtra(
                    record,
                    "durationOfStay",
                    "periodOfStayDays",
                    "validityDays"
                  )}
                </div>
                <div className="it-pvo" style={{ top: "35%", left: "38%" }}>
                  {getExtra(
                    record,
                    "location",
                    "place_of_issue",
                    "placeOfIssue",
                    "issuedIn"
                  )}
                </div>
                <div className="it-pvo" style={{ top: "13%", left: "39%" }}>
                  {getExtra(record, "valableName", "countryName")}
                </div>
                <div
                  className="it-pvo"
                  style={{ top: "2%", right: "2%", fontSize: 20 }}
                >
                  {getExtra(record, "boxNumber", "bxNumber") ||
                    record.refNumber ||
                    ""}
                </div>
                <div className="it-pvo" style={{ top: "45%", left: "67%" }}>
                  {record.passportNumber || ""}
                </div>
                <div className="it-pvo" style={{ top: "52%", left: "40%" }}>
                  {record.fullName || ""}
                </div>
                {photoUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoUrl}
                    alt="Applicant"
                    style={{
                      position: "absolute",
                      top: "25%",
                      left: "1.5%",
                      width: 160,
                      height: 200,
                      objectFit: "cover",
                      opacity: 0.9,
                    }}
                  />
                )}
                <div className="it-pvo" style={{ top: "60%", left: "38%" }}>
                  {getExtra(record, "remarksText", "remarks", "lavSubordinato")}
                </div>
                <div className="it-pv-footer-code" style={{ bottom: "20%" }}>
                  {getExtra(record, "footerCode1", "footerVisa")}
                </div>
                <div className="it-pv-footer-code" style={{ bottom: "13.5%" }}>
                  {getExtra(record, "footerCode2", "mrzLine")}
                </div>
                <div className="it-pv-footer-code" style={{ bottom: "7%" }}>
                  {getExtra(record, "footerCode3")}
                </div>
                {qrUrl && (
                  <div
                    style={{
                      position: "absolute",
                      width: 92,
                      height: 92,
                      right: "4%",
                      bottom: "5%",
                      background: "#fff",
                      border: "1px solid #d4d6dc",
                      padding: 3,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrUrl}
                      alt="QR"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export function ItalyVerify(props: { categorySlug?: string }) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
      }
    >
      <ItalyVerifyInner {...props} />
    </Suspense>
  );
}
