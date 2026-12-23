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

const PORTUGAL_FLAG_URL =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Flag_of_Portugal.svg/240px-Flag_of_Portugal.svg.png";

const PORTUGAL_FLAG_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 400'%3E%3Crect width='240' height='400' fill='%23006600'/%3E%3Crect x='240' width='360' height='400' fill='%23FF0000'/%3E%3Ccircle cx='240' cy='200' r='80' fill='%23FFFF00' stroke='%23000000' stroke-width='4'/%3E%3Crect x='204' y='152' width='72' height='96' rx='18' fill='%23FFFFFF' stroke='%23FF0000' stroke-width='12'/%3E%3C/svg%3E";

const APPLICANTS_SIDE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 110'%3E%3Crect width='160' height='110' fill='%23f3f4f7'/%3E%3Ccircle cx='52' cy='40' r='18' fill='%23cfd3db'/%3E%3Ccircle cx='108' cy='42' r='18' fill='%23cfd3db'/%3E%3Crect x='28' y='60' width='48' height='34' rx='8' fill='%23b4bcc9'/%3E%3Crect x='84' y='62' width='48' height='32' rx='8' fill='%23b4bcc9'/%3E%3Crect x='63' y='64' width='34' height='16' rx='3' fill='%23c60f2f'/%3E%3C/svg%3E";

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
    return `${dd}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
  }
  return `${dd}-${d.toLocaleDateString("en-GB", { month: "short" })}-${d.getFullYear()}`;
}

function getStatusMeta(status?: string): { label: string; cls: string } {
  const raw = (status || "").trim();
  const value = raw.toLowerCase();
  if (["approved", "active", "verified", "success"].includes(value)) {
    return { label: "Approved", cls: "pt-status-approved" };
  }
  if (["pending", "processing", "in-review", "in review"].includes(value)) {
    return { label: "Pending", cls: "pt-status-pending" };
  }
  if (["rejected", "declined", "denied", "invalid"].includes(value)) {
    return { label: "Rejected", cls: "pt-status-rejected" };
  }
  if (!raw) return { label: "Pending", cls: "pt-status-pending" };
  return {
    label: raw.charAt(0).toUpperCase() + raw.slice(1),
    cls: "pt-status-pending",
  };
}

function PortugalVerifyInner({
  categorySlug = "portugal",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [flagSrc, setFlagSrc] = useState(PORTUGAL_FLAG_URL);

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
  const statusMeta = getStatusMeta(record?.status);
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/portugal?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Visa Number", record.visaNumber || getExtra(record, "visaNumber")],
        [
          "Reference Number",
          record.refNumber || getExtra(record, "refNumber", "boxNumber"),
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
          getExtra(record, "location", "issuedIn", "placeOfIssue", "place_of_issue"),
        ],
        [
          "Entries",
          getExtra(record, "entries", "numberOfEntries", "ofEntry"),
        ],
        [
          "Duration Of Stay",
          getExtra(
            record,
            "durationOfStay",
            "periodOfStayDays",
            "validityDays"
          ),
        ],
        ["Remarks", getExtra(record, "remarksText", "remarks")],
      ]
    : [];

  return (
    <div className="pt-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Merriweather:wght@700&display=swap');

        .pt-root * { box-sizing: border-box; }
        .pt-root {
          margin: 0;
          background: radial-gradient(circle at 90% 10%, #f8eef1 0, #ffffff 35%), linear-gradient(180deg, #ffffff 0%, #ffffff 100%);
          color: #101114;
          font-family: 'Manrope', sans-serif;
          min-height: 100vh;
        }
        .pt-header {
          background: blue;
          border-bottom: 1px solid #e3e4e8;
        }
        .pt-header-inner {
          background: blue;
          max-width: 1100px;
          margin: 0 auto;
          padding: 22px 18px;
          // display: flex;
          // justify-content: space-between;
          // align-items: center;
          text-align: center;
          gap: 16px;
        }
        .pt-crest {
          width: 144px;
          height: 144px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          border: 1px solid #d4d6dc;
          overflow: hidden;
          flex-shrink: 0;
        }
        .pt-crest img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .pt-title-block { flex: 1; text-align: center; }
        .pt-title {
          margin: 0;
          font-family: 'Merriweather', Georgia, serif;
          font-size: 2.35rem;
          line-height: 1.2;
          color: #ffffff;
          font-weight: 700;
        }
        .pt-subtitle {
          margin: 6px 0 0;
          font-size: 1.25rem;
          font-weight: 800;
          color: #ffffff;
        }
        .pt-header-spacer { width: 144px; flex-shrink: 0; }
        .pt-accent-line {
          height: 3px;
          background: linear-gradient(90deg, #c60f2f 0%, #8f0b22 48%, #111111 100%);
        }
        .pt-page {
          max-width: 1100px;
          margin: 32px auto;
          padding: 0 18px 34px;
        }
        .pt-alert-error {
          margin: 0 auto 18px;
          max-width: 760px;
          border: 1px solid #efc7d0;
          background: #fff5f7;
          color: #8f0b22;
          border-radius: 12px;
          padding: 12px 14px;
          font-weight: 600;
        }
        .pt-search-card {
          max-width: 760px;
          margin: 0 auto;
          background: #ffffff;
          border: 1px solid #e3e4e8;
          border-radius: 18px;
          padding: 26px;
        }
        .pt-search-title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          color: #111111;
        }
        .pt-search-note {
          margin: 6px 0 18px;
          color: #3f434b;
          font-size: 0.96rem;
        }
        .pt-input-wrap {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 10px;
          border: 2px solid #c8ccd4;
          border-radius: 16px;
          padding: 8px 10px;
          background: #ffffff;
          margin-bottom: 10px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .pt-input-wrap:focus-within {
          border-color: #c60f2f;
          box-shadow: 0 0 0 3px rgba(198, 15, 47, 0.12);
        }
        .pt-search-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #fdecef;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #8f0b22;
          flex-shrink: 0;
        }
        .pt-search-side-img {
          width: 64px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid #d4d6dc;
          background: #f3f4f7;
          flex-shrink: 0;
        }
        .pt-search-side-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .pt-search-input {
          width: 100%;
          border: none;
          padding: 12px 8px;
          font-size: 1rem;
          outline: none;
          background: transparent;
          color: #101114;
        }
        .pt-verify-btn {
          border: none;
          border-radius: 11px;
          padding: 14px 22px;
          font-weight: 800;
          font-size: 0.95rem;
          background: linear-gradient(180deg, #d3183b, #b40f2c);
          color: #ffffff;
          cursor: pointer;
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform 0.15s ease, filter 0.15s ease;
        }
        .pt-verify-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .pt-result-card {
          background: #ffffff;
          border: 1px solid #e3e4e8;
          border-radius: 18px;
          box-shadow: 0 20px 45px rgba(14, 16, 20, 0.1);
          overflow: hidden;
        }
        .pt-verified-banner {
          padding: 18px 20px 8px;
          text-align: center;
        }
        .pt-verified-icon {
          width: 74px;
          height: 74px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: #2db24a;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 20px rgba(45, 178, 74, 0.28);
        }
        .pt-verified-text {
          margin: 0;
          color: #1a8d3f;
          font-weight: 800;
          font-size: 1.85rem;
        }
        .pt-result-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          padding: 18px 20px;
          border-bottom: 1px solid #e3e4e8;
          background: linear-gradient(120deg, #ffffff 0%, #fff5f7 100%);
          flex-wrap: wrap;
        }
        .pt-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 0.87rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
        .pt-status-approved { background: #f0f1f3; color: #101114; border: 1px solid #d5d9df; }
        .pt-status-pending { background: #f6f6f7; color: #101114; border: 1px solid #d8dbe0; }
        .pt-status-rejected { background: #fdecef; color: #8f0b22; border: 1px solid #eecbd2; }
        .pt-action-row { display: flex; gap: 10px; flex-wrap: wrap; }
        .pt-action-btn {
          border: 1px solid #ced1d8;
          border-radius: 10px;
          padding: 9px 13px;
          color: #111111;
          font-weight: 700;
          font-size: 0.88rem;
          background: #ffffff;
          cursor: pointer;
        }
        .pt-action-btn-primary {
          background: #8f0b22;
          border-color: #8f0b22;
          color: #ffffff;
        }
        .pt-result-main { display: flex; flex-direction: column; }
        .pt-left-panel {
          border-bottom: 1px solid #e3e4e8;
          padding: 22px 18px;
          background: linear-gradient(180deg, #ffffff 0%, #fff7f9 100%);
        }
        .pt-photo-wrap {
          width: 100%;
          max-width: 215px;
          margin: 0 auto;
          aspect-ratio: 3 / 4;
          border-radius: 14px;
          border: 1px solid #d8dbe2;
          overflow: hidden;
          background: #f3f4f7;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .pt-photo-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .pt-photo-placeholder {
          color: #5c616b;
          font-weight: 700;
          font-size: 0.9rem;
          text-align: center;
          padding: 12px;
        }
        .pt-right-panel { padding: 22px 20px; }
        .pt-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 16px;
        }
        .pt-detail {
          border-bottom: 1px dashed #dde0e7;
          padding-bottom: 10px;
          min-height: 60px;
        }
        .pt-detail-label {
          display: block;
          color: #505560;
          font-size: 0.79rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          margin-bottom: 4px;
          text-transform: uppercase;
        }
        .pt-detail-value {
          display: block;
          color: #17181d;
          font-size: 0.98rem;
          font-weight: 700;
          line-height: 1.35;
          overflow-wrap: anywhere;
        }
        .pt-pv-section { display: none; }
        .pt-pv-canvas {
          position: relative;
          width: 100%;
          max-width: 670px;
          aspect-ratio: 670 / 458;
          background-image: linear-gradient(0deg, rgba(255,255,255,0.20), rgba(255,255,255,0.20)), url('/images/portugal/best-putogal-visa.png');
          background-size: cover;
          background-position: center;
          overflow: hidden;
          margin: 0 auto;
        }
        .pt-pv-overlay {
          position: absolute;
          color: #756d6d;
          font-weight: 700;
          line-height: 1.15;
          text-shadow: 0 1px 1px rgba(255,255,255,0.7);
          font-size: 18px;
          font-family: "OCR-B", monospace;
        }
        .pt-pv-footer-code {
          position: absolute;
          left: 12%;
          font-size: 26px;
          font-weight: 700;
          color: #756d6d;
          font-family: "OCR-B", monospace;
        }
        .pt-pv-qr {
          position: absolute;
          width: 95px;
          height: 95px;
          right: 4%;
          bottom: 5%;
          background: #ffffff;
          border: 1px solid #d4d6dc;
          padding: 3px;
        }
        .pt-pv-qr img { width: 100%; height: 100%; object-fit: contain; display: block; }
        @media (max-width: 760px) {
          // .pt-header-inner { flex-direction: column; }
          .pt-header-spacer { display: none; }
          .pt-crest { width: 112px; height: 112px; }
          .pt-title { font-size: 1.85rem; }
          .pt-subtitle { font-size: 1rem; }
        }
        @media (max-width: 680px) {
          .pt-details-grid { grid-template-columns: 1fr; }
        }
        @media print {
          @page { size: A4 portrait; margin: 5mm; }
          .pt-header, .pt-action-row, .pt-search-card, .pt-alert-error, .pt-result-card { display: none !important; }
          .pt-page { margin: 0; padding: 0; max-width: none; width: 100%; }
          .pt-pv-section { display: block !important; width: 8.27in; margin: 0 auto; padding: 0; }
        }
      `}</style>

      <header className="pt-header">
        <div className="pt-header-inner">
          <span className="pt-crest">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={flagSrc}
              alt="Portugal Flag"
              onError={() => {
                if (flagSrc !== PORTUGAL_FLAG_FALLBACK) {
                  setFlagSrc(PORTUGAL_FLAG_FALLBACK);
                }
              }}
            />
          </span>
          <div className="pt-title-block">
            <h1 className="pt-title">Republic of Portugal</h1>
            <p className="pt-subtitle">Visa Verification System</p>
          </div>
          <div className="pt-header-spacer" aria-hidden="true" />
        </div>
        <div className="pt-accent-line" />
      </header>

      <main className="pt-page">
        {searched && !loading && errorMessage && (
          <div className="pt-alert-error">{errorMessage}</div>
        )}

        {!record ? (
          <section className="pt-search-card">
            <h2 className="pt-search-title">Verify Portugal Visa Record</h2>
            <p className="pt-search-note">
              Enter Passport Number or Box Number to retrieve official
              verification details.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="pt-input-wrap">
                <span className="pt-search-icon" aria-hidden="true">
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
                  className="pt-search-input"
                  type="text"
                  placeholder="Passport Number or Box Number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
                <span className="pt-search-side-img" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={APPLICANTS_SIDE_SVG} alt="Applicants" />
                </span>
              </div>
              <button type="submit" className="pt-verify-btn" disabled={loading}>
                <svg
                  style={{ width: 28, height: 28 }}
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
            <section className="pt-result-card">
              <div className="pt-verified-banner">
                <span className="pt-verified-icon" aria-hidden="true">
                  <svg
                    width="42"
                    height="42"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M20 7 10 17l-6-6"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 className="pt-verified-text">Visa Verified</h2>
              </div>

              <div className="pt-result-head">
                <span className={`pt-badge ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
                <div className="pt-action-row">
                  <button
                    type="button"
                    className="pt-action-btn"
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
                    className="pt-action-btn pt-action-btn-primary"
                    onClick={() => window.print()}
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>

              <div className="pt-result-main">
                <aside className="pt-left-panel">
                  <div className="pt-photo-wrap">
                    {photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={photoUrl} alt="Applicant Photo" />
                    ) : (
                      <div className="pt-photo-placeholder">
                        Applicant Photo Unavailable
                      </div>
                    )}
                  </div>
                </aside>

                <section className="pt-right-panel">
                  <div className="pt-details-grid">
                    {fields
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <div key={lbl} className="pt-detail">
                          <span className="pt-detail-label">{lbl}</span>
                          <span className="pt-detail-value">{val}</span>
                        </div>
                      ))}
                  </div>
                </section>
              </div>
            </section>

            {/* Print Sheet matching portugal/index.php .print-visa-canvas */}
            <section className="pt-pv-section" aria-hidden="true">
              <div className="pt-pv-canvas">
                <div
                  className="pt-pv-overlay"
                  style={{ top: "20%", left: "32%", fontSize: 16 }}
                >
                  {fmtDate(record.issueDate || "", true)}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "18%", left: "68%" }}
                >
                  {fmtDate(getExtra(record, "validFrom", "valid_from"), true)}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "46%", left: "32%" }}
                >
                  {fmtDate(record.expireDate || "", true)}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "28%", left: "38%" }}
                >
                  {record.visaType || ""}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "29%", left: "61%" }}
                >
                  {getExtra(record, "entries", "numberOfEntries", "ofEntry")}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "29%", right: "10%" }}
                >
                  {getExtra(
                    record,
                    "durationOfStay",
                    "periodOfStayDays",
                    "validityDays"
                  )}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "35%", left: "38%" }}
                >
                  {getExtra(
                    record,
                    "location",
                    "issuedIn",
                    "placeOfIssue",
                    "place_of_issue"
                  )}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "13%", left: "39%", fontSize: 16 }}
                >
                  {getExtra(record, "valableName", "countryName")}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "2%", right: "2%", fontSize: 22 }}
                >
                  {getExtra(record, "boxNumber") || record.refNumber || ""}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "45%", left: "67%" }}
                >
                  {record.passportNumber || ""}
                </div>
                <div
                  className="pt-pv-overlay"
                  style={{ top: "52%", left: "40%", fontSize: 18 }}
                >
                  {record.fullName || ""}
                </div>

                {photoUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoUrl}
                    alt="Applicant Image"
                    style={{
                      position: "absolute",
                      top: "25%",
                      left: "1.5%",
                      width: 160,
                      height: 200,
                      opacity: 0.9,
                      objectFit: "cover",
                    }}
                  />
                )}

                <div
                  className="pt-pv-overlay"
                  style={{ top: "60%", left: "38%", fontSize: 16 }}
                >
                  {getExtra(record, "remarksText", "remarks")}
                </div>
                <div className="pt-pv-footer-code" style={{ bottom: "20%" }}>
                  {getExtra(record, "footerCode1", "footerVisa")}
                </div>
                <div className="pt-pv-footer-code" style={{ bottom: "13.5%" }}>
                  {getExtra(record, "footerCode2", "mrzLine")}
                </div>
                <div className="pt-pv-footer-code" style={{ bottom: "7%" }}>
                  {getExtra(record, "footerCode3")}
                </div>

                {qrUrl && (
                  <div className="pt-pv-qr">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrUrl} alt="Verification QR" />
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

export function PortugalVerify(props: { categorySlug?: string }) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
      }
    >
      <PortugalVerifyInner {...props} />
    </Suspense>
  );
}
