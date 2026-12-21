"use client";

import { useState, useEffect, Suspense } from "react";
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
  applicantImage?: { url?: string };
  extraData?: Record<string, unknown>;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDateLong(v?: string): string {
  const s = (v || "").trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
}

function fmtDateShort(v?: string): string {
  const s = (v || "").trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

function pick(rec: VerifyRecord, keys: string[], extraKeys: string[] = []): string {
  for (const k of keys) {
    const val = (rec as unknown as Record<string, unknown>)[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  const ex = rec.extraData || {};
  for (const k of extraKeys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function AlbaniaVerifyInner({ categorySlug = "albania" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(
    searchParams.get("q") ||
      searchParams.get("passport") ||
      searchParams.get("visa") ||
      ""
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [qrUrl, setQrUrl] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setErrorMessage("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMessage(
          data.message || "No Albania visa found for this number."
        );
        return;
      }
      setRecord(data.record);
      if (typeof window !== "undefined") {
        const verifyLink = `${window.location.origin}${window.location.pathname}?verified=1&id=${encodeURIComponent(data.record._id)}`;
        setQrUrl(
          `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyLink)}`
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
    const q =
      searchParams.get("q") ||
      searchParams.get("passport") ||
      searchParams.get("visa") ||
      "";
    if (id || q) {
      runSearch({ id, q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const boxNumber = record
    ? pick(record, ["refNumber"], ["boxNumber", "bei_number"])
    : "";
  const applicantImageUrl = record?.applicantImage?.url || "";

  const visaFields: [string, string][] = record
    ? [
        ["Visa Number", pick(record, ["visaNumber"], ["visaNumber", "visa_number"])],
        ["BEI Number", boxNumber],
        ["Name", pick(record, ["fullName"], ["surname", "name", "full_name"])],
        ["Passport Number", pick(record, ["passportNumber"], ["passport", "passportNumber", "passport_number"])],
        ["Visa Type", pick(record, ["visaType"], ["visaType", "visa_type"])],
        ["Entries", pick(record, [], ["entries", "ofEntry"])],
        ["Duration Of Stay", pick(record, [], ["duration", "durationOfStay", "validityDays", "visa_fee"])],
        ["Issue Date", fmtDateLong(pick(record, ["issueDate"], ["me_on_le", "issueDate", "issue_date"]))],
        ["Valid From", fmtDateLong(pick(record, [], ["nga_from", "validFrom", "valid_from"]))],
        ["Valid Until", fmtDateLong(pick(record, ["expireDate"], ["deri_until", "validUntil", "valid_until"]))],
        ["Issued In", pick(record, [], ["place_of_issue", "issued_in", "issuedIn", "placeOfIssue"])],
        ["Valable Pour", pick(record, [], ["valable_pour", "valableName", "valable_name"])],
        ["Ref Line 1", pick(record, [], ["ref_line1", "footerCode1", "footer_code_1"])],
        ["Ref Line 2", pick(record, [], ["ref_line2", "footerCode2", "footer_code_2"])],
        ["Jashtme DateTime", pick(record, [], ["jashtme_datetime", "jashtmeDateTime"])],
        ["Affairs DateTime", pick(record, [], ["affairs_datetime", "affairsDateTime"])],
        ["Status", pick(record, ["status"], ["status"])],
      ]
    : [];

  return (
    <div className="alb-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Merriweather:wght@700&display=swap');

        .alb-root {
          --bg: #ffffff;
          --ink: #101114;
          --muted: #3f434b;
          --line: #e3e4e8;
          --red: #c60f2f;
          --red-dark: #8f0b22;
          --dark-accent: #111111;
          --black: #111111;
          --card: #ffffff;
          --line-soft: #d4d6dc;
          --line-input: #c8ccd4;
          --line-card: #d8dbe2;
          --line-qr: #e5e7ed;
          --line-detail: #dde0e7;
          --surface-soft: #f8eef1;
          --surface-danger: #fff5f7;
          --surface-danger-soft: #fdecef;
          --surface-photo: #f3f4f7;
          --surface-head-soft: #fff5f7;
          --surface-left-soft: #fff7f9;
          --text-danger: #8f0b22;
          --text-soft: #5c616b;
          --text-detail-label: #505560;
          --text-detail-value: #17181d;
          --line-danger: #efc7d0;
          --btn-red-top: #d3183b;
          --btn-red-bottom: #b40f2c;
          --focus-ring: rgba(198, 15, 47, 0.12);
          --shadow: 0 20px 45px rgba(14, 16, 20, 0.1);
          --radius-lg: 18px;
          margin: 0;
          background: radial-gradient(circle at 90% 10%, var(--surface-soft) 0, var(--bg) 35%), linear-gradient(180deg, var(--bg) 0%, var(--bg) 100%);
          color: var(--ink);
          font-family: 'Manrope', sans-serif;
          min-height: 100vh;
        }

        .alb-header {
          background: blue;
          border-bottom: 1px solid var(--line);
          z-index: 10;
        }

        .alb-header-inner {
          background: blue;
          margin: 0 auto;
          padding: 22px 18px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          gap: 14px;
        }

        .alb-crest {
          width: 144px;
          height: 144px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--bg);
          border: 1px solid var(--line-soft);
          overflow: hidden;
          flex-shrink: 0;
        }

        .alb-crest img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .alb-title {
          margin: 0;
          font-family: 'Merriweather', serif;
          font-size: 2.35rem;
          line-height: 1.2;
          color: var(--bg);
        }

        .alb-accent-line {
          height: 3px;
          background: linear-gradient(90deg, var(--red) 0%, var(--red-dark) 48%, var(--dark-accent) 100%);
        }

        .alb-page {
          max-width: 1100px;
          margin: 32px auto;
          padding: 0 18px 34px;
        }

        .alb-alert-error {
          margin: 0 auto 18px;
          max-width: 760px;
          border: 1px solid var(--line-danger);
          background: var(--surface-danger);
          color: var(--text-danger);
          border-radius: 12px;
          padding: 12px 14px;
          font-weight: 600;
        }

        .alb-search-card {
          max-width: 760px;
          margin: 0 auto;
          background: var(--card);
          border: 1px solid var(--line);
          border-radius: var(--radius-lg);
          padding: 26px;
        }

        .alb-search-title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--black);
        }

        .alb-search-note {
          margin: 6px 0 18px;
          color: var(--muted);
          font-size: 0.96rem;
        }

        .alb-search-input-wrap {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 10px;
          border: 2px solid var(--line-input);
          border-radius: 16px;
          padding: 8px 10px;
          background: var(--bg);
          margin-bottom: 10px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .alb-search-input-wrap:focus-within {
          border-color: var(--red);
          box-shadow: 0 0 0 3px var(--focus-ring);
        }

        .alb-search-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: var(--surface-danger-soft);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--red-dark);
          flex-shrink: 0;
        }

        .alb-search-side-image {
          width: 64px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid var(--line-soft);
          background: var(--surface-photo);
          flex-shrink: 0;
        }

        .alb-search-side-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .alb-search-input {
          width: 100%;
          border: none;
          padding: 12px 8px;
          font-size: 1rem;
          outline: none;
          background: transparent;
          color: #101114;
        }

        .alb-verify-btn {
          border: none;
          border-radius: 11px;
          padding: 14px 22px;
          font-weight: 800;
          font-size: 0.95rem;
          background: linear-gradient(180deg, var(--btn-red-top), var(--btn-red-bottom));
          color: var(--bg);
          cursor: pointer;
          display: flex;
          width: 100%;
          margin: 0;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .alb-verify-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .alb-result-card {
          background: var(--card);
          border: 1px solid var(--line);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          overflow: hidden;
        }

        .alb-verified-banner {
          padding: 18px 20px 8px;
          text-align: center;
        }

        .alb-verified-icon {
          width: 74px;
          height: 74px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: #2db24a;
          color: #fff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 20px rgba(45, 178, 74, 0.28);
        }

        .alb-verified-text {
          margin: 0;
          color: #1a8d3f;
          font-weight: 800;
          font-size: 1.85rem;
        }

        .alb-result-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          padding: 18px 20px;
          border-bottom: 1px solid var(--line);
          background: linear-gradient(120deg, var(--bg) 0%, var(--surface-head-soft) 100%);
          flex-wrap: wrap;
        }

        .alb-result-main {
          display: flex;
          flex-direction: column;
        }

        .alb-left-panel {
          border-bottom: 1px solid var(--line);
          padding: 22px 18px;
          background: linear-gradient(180deg, var(--bg) 0%, var(--surface-left-soft) 100%);
        }

        .alb-photo-wrap {
          width: 100%;
          max-width: 215px;
          margin: 0 auto;
          aspect-ratio: 3 / 4;
          border-radius: 14px;
          border: 1px solid var(--line-card);
          overflow: hidden;
          background: var(--surface-photo);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .alb-photo-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .alb-photo-placeholder {
          color: var(--text-soft);
          font-weight: 700;
          font-size: 0.9rem;
          text-align: center;
          padding: 12px;
        }

        .alb-right-panel {
          padding: 22px 20px;
        }

        .alb-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 16px;
        }

        .alb-detail {
          border-bottom: 1px dashed var(--line-detail);
          padding-bottom: 10px;
          min-height: 60px;
        }

        .alb-detail-label {
          display: block;
          color: var(--text-detail-label);
          font-size: 0.79rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          margin-bottom: 4px;
          text-transform: uppercase;
        }

        .alb-detail-value {
          display: block;
          color: var(--text-detail-value);
          font-size: 0.98rem;
          font-weight: 700;
          line-height: 1.35;
          overflow-wrap: anywhere;
        }

        .alb-print-visa-canvas {
          display: none;
        }

        .alb-pv-canvas {
          position: relative;
          width: 100%;
          max-width: 670px;
          aspect-ratio: 670 / 458;
          background-image: linear-gradient(0deg, rgba(255,255,255,0.20), rgba(255,255,255,0.20)), url('/image/best-putogal-visa.png');
          background-size: cover;
          background-position: center;
          overflow: hidden;
          margin: 0 auto;
        }

        .alb-pv-overlay {
          position: absolute;
          color: #756d6d;
          font-weight: 700;
          line-height: 1.15;
          text-shadow: 0 1px 1px rgba(255, 255, 255, 0.7);
          font-size: 18px;
          font-family: "OCR-B", monospace;
        }

        .alb-pv-footer-code {
          position: absolute;
          left: 12%;
          font-size: 26px;
          font-weight: 700;
          color: #756d6d;
          font-family: "OCR-B", monospace;
        }

        @media (max-width: 680px) {
          .alb-title {
            font-size: 2.05rem;
            margin-bottom: 8px;
          }
          .alb-details-grid {
            grid-template-columns: 1fr;
          }
        }

        @media print {
          @page { size: A4 portrait; margin: 5mm; }
          .alb-header,
          .alb-search-card,
          .alb-alert-error,
          .alb-result-card {
            display: none !important;
          }
          .alb-page { margin: 0; padding: 0; max-width: none; width: 100%; }
          .alb-print-visa-canvas { display: block; width: 8.27in; margin: 0 auto; padding: 0; }
        }
      `}</style>

      <header className="alb-header">
        <div className="alb-header-inner">
          <span className="alb-crest">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/image/albinia.png" alt="Albania Flag" />
          </span>
          <div>
            <h1 className="alb-title">Republic of Albania</h1>
            <p className="alb-search-title" style={{ color: "white" }}>
              Visa Verification System
            </p>
          </div>
        </div>
        <div className="alb-accent-line" />
      </header>

      <main className="alb-page">
        {errorMessage && (
          <div className="alb-alert-error">{errorMessage}</div>
        )}

        {!record ? (
          <section className="alb-search-card">
            <h2 className="alb-search-title">Verify Albania Visa Record</h2>
            <p className="alb-search-note">
              Enter Passport Number or Box Number to retrieve official verification details.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = searchValue.trim();
                if (!q) {
                  setErrorMessage("Please enter Passport Number or Box Number.");
                  return;
                }
                runSearch({ q });
              }}
            >
              <div className="alb-search-input-wrap">
                <span className="alb-search-icon" aria-hidden="true">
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
                  className="alb-search-input"
                  type="text"
                  name="visa_number"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Passport Number or Box Number"
                  required
                />
                <span className="alb-search-side-image" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 110'%3E%3Crect width='160' height='110' fill='%23f3f4f7'/%3E%3Ccircle cx='52' cy='40' r='18' fill='%23cfd3db'/%3E%3Ccircle cx='108' cy='42' r='18' fill='%23cfd3db'/%3E%3Crect x='28' y='60' width='48' height='34' rx='8' fill='%23b4bcc9'/%3E%3Crect x='84' y='62' width='48' height='32' rx='8' fill='%23b4bcc9'/%3E%3Crect x='63' y='64' width='34' height='16' rx='3' fill='%23c60f2f'/%3E%3C/svg%3E"
                    alt="Applicants"
                  />
                </span>
              </div>
              <button
                type="submit"
                className="alb-verify-btn"
                disabled={loading}
              >
                <svg
                  style={{ width: 30, height: 30 }}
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
            <section className="alb-result-card">
              <div className="alb-verified-banner">
                <span className="alb-verified-icon" aria-hidden="true">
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
                <h2 className="alb-verified-text">Visa Verified</h2>
              </div>

              <div className="alb-result-head" />

              <div className="alb-result-main">
                <aside className="alb-left-panel">
                  <div className="alb-photo-wrap">
                    {applicantImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={applicantImageUrl} alt="Applicant Photo" />
                    ) : (
                      <div className="alb-photo-placeholder">
                        Applicant Photo Unavailable
                      </div>
                    )}
                  </div>
                </aside>

                <section className="alb-right-panel">
                  <div className="alb-details-grid">
                    {visaFields.map(([label, value]) => (
                      <div className="alb-detail" key={label}>
                        <span className="alb-detail-label">{label}</span>
                        <span className="alb-detail-value">
                          {value && value.trim() !== "" ? value : "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </section>

            {/* Hidden print visa sticker canvas */}
            <section className="alb-print-visa-canvas" aria-hidden="true">
              <div className="alb-pv-canvas">
                <div className="alb-pv-overlay" style={{ top: "20%", left: "32%", fontSize: 16 }}>
                  {fmtDateShort(pick(record, ["issueDate"], ["me_on_le", "issueDate", "issue_date"]))}
                </div>
                <div className="alb-pv-overlay" style={{ top: "18%", left: "68%" }}>
                  {fmtDateShort(pick(record, [], ["nga_from", "validFrom", "valid_from"]))}
                </div>
                <div className="alb-pv-overlay" style={{ top: "46%", left: "32%" }}>
                  {fmtDateShort(pick(record, ["expireDate"], ["deri_until", "validUntil", "valid_until"]))}
                </div>
                <div className="alb-pv-overlay" style={{ top: "28%", left: "38%" }}>
                  {pick(record, ["visaType"], ["visaType", "visa_type"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "29%", left: "61%" }}>
                  {pick(record, [], ["entries", "ofEntry"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "29%", right: "10%" }}>
                  {pick(record, [], ["duration", "durationOfStay", "validityDays"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "35%", left: "38%" }}>
                  {pick(record, [], ["place_of_issue", "issued_in", "issuedIn"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "13%", left: "39%", fontSize: 16 }}>
                  {pick(record, [], ["valable_pour", "valableName", "valable_name"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "2%", right: "2%", fontSize: 22 }}>
                  {boxNumber || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "45%", left: "67%" }}>
                  {pick(record, ["passportNumber"], ["passport", "passportNumber", "passport_number"]) || "-"}
                </div>
                <div className="alb-pv-overlay" style={{ top: "52%", left: "40%", fontSize: 18 }}>
                  {pick(record, ["fullName"], ["surname", "name", "full_name"]) || "-"}
                </div>
                {applicantImageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={applicantImageUrl}
                    alt="Applicant"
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
                <div className="alb-pv-overlay" style={{ top: "60%", left: "38%", fontSize: 16 }}>
                  {pick(record, [], ["remarksText", "remarks"]) || "-"}
                </div>
                <div className="alb-pv-footer-code" style={{ bottom: "20%" }}>
                  {pick(record, [], ["footerCode1", "ref_line1"])}
                </div>
                <div className="alb-pv-footer-code" style={{ bottom: "13.5%" }}>
                  {pick(record, [], ["footerCode2", "ref_line2"])}
                </div>
                <div className="alb-pv-footer-code" style={{ bottom: "7%" }}>
                  {pick(record, [], ["footerCode3", "ref_line3"])}
                </div>
                {qrUrl && (
                  <div
                    style={{
                      position: "absolute",
                      width: 95,
                      height: 95,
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
                      alt="Verification QR"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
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

export function AlbaniaVerify({ categorySlug = "albania" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <AlbaniaVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
