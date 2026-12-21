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

const CAPTCHA_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function createCaptchaCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
  }
  return code;
}

function pick(
  rec: VerifyRecord,
  keys: string[],
  extraKeys: string[] = []
): string {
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

function fmtDate(val: string): string {
  const s = (val || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);
  return s;
}

function AndorraVerifyInner({
  categorySlug = "andorra",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();

  // Landing / Search form state (matches index.php)
  const [passport, setPassport] = useState("");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("");
  const [searchBy, setSearchBy] = useState<"grant" | "app_id">("grant");
  const [keyword, setKeyword] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [formError, setFormError] = useState("");

  // Result view state (matches check-status.php)
  const [view, setView] = useState<"form" | "result">("form");
  const [resultQuery, setResultQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [qrUrl, setQrUrl] = useState("");

  function refreshCaptcha() {
    setCaptchaCode(createCaptchaCode());
    setCaptchaInput("");
  }

  async function runSearch(params: {
    id?: string;
    keyword?: string;
    passport?: string;
    dob?: string;
    nationality?: string;
  }) {
    setView("result");
    setLoading(true);
    setErrorMessage("");
    setRecord(null);
    setQrUrl("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.keyword) qs.set("keyword", params.keyword);
      if (params.passport) qs.set("passport", params.passport);
      if (params.dob) qs.set("dob", params.dob);
      if (params.nationality) qs.set("nationality", params.nationality);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMessage(
          data.message ||
            "No valid Andorra E-Visa record found matching your query. Please verify your Travel Document Number, Visa Grant Number, or Application ID and try again."
        );
        return;
      }

      const found: VerifyRecord = data.record;
      setRecord(found);

      if (typeof window !== "undefined") {
        const passportVal = pick(
          found,
          ["passportNumber"],
          ["passport_number", "passport"]
        );
        const grantVal = pick(
          found,
          ["visaNumber"],
          ["visa_grant_number", "visaNumber"]
        );
        const paramVal = passportVal || grantVal || found._id;
        const verifyLink = `${window.location.origin}${window.location.pathname}?passport=${encodeURIComponent(paramVal)}`;
        setQrUrl(
          `https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=0&data=${encodeURIComponent(verifyLink)}`
        );
      }
    } catch {
      setErrorMessage("Server error while verifying record. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setCaptchaCode(createCaptchaCode());

    const id = (searchParams.get("id") || "").trim();
    const urlKeyword = (
      searchParams.get("keyword") ||
      searchParams.get("visa_grant_number") ||
      searchParams.get("app_id") ||
      searchParams.get("grant") ||
      searchParams.get("q") ||
      searchParams.get("visa") ||
      ""
    ).trim();
    const urlPassport = (
      searchParams.get("passport") ||
      searchParams.get("passport_number") ||
      ""
    ).trim();
    const urlDob = (searchParams.get("dob") || "").trim();
    const urlNat = (searchParams.get("nationality") || "").trim();

    if (id || urlKeyword || urlPassport) {
      setResultQuery(urlKeyword || urlPassport);
      runSearch({
        id,
        keyword: urlKeyword,
        passport: urlPassport,
        dob: urlDob,
        nationality: urlNat,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetToHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("form");
    setRecord(null);
    setErrorMessage("");
    setFormError("");
    setQrUrl("");
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const p = passport.trim();
    const d = dob.trim();
    const n = nationality.trim();
    const kw = keyword.trim();
    const cap = captchaInput.trim();

    if (!p && !kw) {
      setFormError(
        "Please enter your Travel Document Number or Visa Grant Number / Application ID."
      );
      return;
    }

    if (!cap || cap.toUpperCase() !== captchaCode.toUpperCase()) {
      setFormError("Invalid verification captcha code. Please try again.");
      refreshCaptcha();
      return;
    }

    setResultQuery(kw || p);
    runSearch({ passport: p, dob: d, nationality: n, keyword: kw });
  }

  function handleFormReset() {
    setPassport("");
    setDob("");
    setNationality("");
    setSearchBy("grant");
    setKeyword("");
    setFormError("");
    refreshCaptcha();
  }

  function handleTopSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = resultQuery.trim();
    if (!q) return;
    runSearch({ keyword: q });
  }

  // Map MongoDB fields (supports visaguro-next visa-configs.ts + snake_case/camelCase)
  const surname = record
    ? pick(record, ["fullName"], ["surname"])
    : "";
  const givenNames = record
    ? pick(record, [], ["given_names", "givenNames"])
    : "";
  const fullName = record
    ? pick(record, [], ["full_name", "fullName"]) ||
      [givenNames, surname].filter(Boolean).join(" ").trim() ||
      pick(record, ["fullName"], [])
    : "";
  const sex = record ? pick(record, [], ["sex", "gender"]) : "";
  const recNationality = record
    ? pick(record, ["nationality"], ["nationality"])
    : "";
  const passportNumber = record
    ? pick(record, ["passportNumber"], ["passport_number", "passport"])
    : "";
  const visaCategoryType = record
    ? pick(record, ["visaType"], ["visa_category_type", "visaType"])
    : "";
  const visaGrantNumber = record
    ? pick(record, ["visaNumber"], ["visa_grant_number", "visaNumber"])
    : "";
  const visaGrantDate = record
    ? fmtDate(pick(record, ["issueDate"], ["visa_grant_date", "issueDate"]))
    : "";
  const dateOfBirth = record
    ? fmtDate(pick(record, [], ["date_of_birth", "dob"]))
    : "";
  const applicationId = record
    ? pick(record, ["refNumber"], ["application_id", "applicationId"])
    : "";
  const applicationDate = record
    ? fmtDate(pick(record, [], ["application_date", "applicationDate"]))
    : "";
  const toVisitTerritory = record
    ? pick(record, [], ["to_visit_territory", "toVisitTerritory"])
    : "";
  const employerName = record
    ? pick(record, [], ["employer_name", "employerName"])
    : "";
  const category = record ? pick(record, [], ["category", "occupation"]) : "";
  const visaValidity = record
    ? fmtDate(pick(record, ["expireDate"], ["visa_validity", "visaValidity"]))
    : "";
  const rawStatus = record
    ? pick(record, ["status"], ["status"]) || "Active"
    : "Active";
  const statusLower = rawStatus.toLowerCase();
  const isExpired = statusLower === "expired" || statusLower === "cancelled";
  const displayStatus =
    statusLower === "active" || statusLower === "approved"
      ? "GRANTED"
      : rawStatus.toUpperCase();
  const photoUrl = record?.applicantImage?.url || "";
  const shortId = record?._id ? record._id.slice(-6).toUpperCase() : "";

  return (
    <div className="and-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=swap');

        .and-root {
          --andorra-blue-gradient: linear-gradient(135deg, #1e5ba8 0%, #2563eb 50%, #1d4ed8 100%);
          --navy-header: #08172c;
          --navy-active-underline: #38bdf8;
          --text-dark: #0f172a;
          --text-muted: #475569;
          --bg-light: #ebf1f7;
          --border-color: #cbd5e1;
          --btn-check: #0b2545;
          --btn-reset: #8a99ad;
          --status-green: #10b981;
          --status-red: #ef4444;

          font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: #ebf1f7;
          color: var(--text-dark);
          line-height: 1.5;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .and-root *, .and-root *::before, .and-root *::after {
          box-sizing: border-box;
        }

        .and-root a {
          text-decoration: none;
          color: inherit;
        }

        /* HEADER TOP BANNER */
        .and-top-header-banner {
          width: 100%;
          line-height: 0;
        }

        .and-top-header-banner img {
          width: 100%;
          height: auto;
          display: block;
        }

        /* NAVIGATION BAR */
        .and-main-navbar {
          background-color: var(--navy-header);
          color: #ffffff;
        }

        .and-navbar-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
        }

        .and-nav-left-menu,
        .and-nav-right-menu {
          display: flex;
          list-style: none;
          gap: 28px;
          align-items: center;
          margin: 0;
          padding: 0;
        }

        .and-nav-left-menu a,
        .and-nav-right-menu a {
          display: inline-block;
          font-size: 14.5px;
          font-weight: 600;
          color: #e2e8f0;
          padding: 14px 0;
          position: relative;
          transition: color 0.2s;
          cursor: pointer;
        }

        .and-nav-left-menu a:hover,
        .and-nav-right-menu a:hover {
          color: #ffffff;
        }

        .and-nav-left-menu a.active {
          color: #ffffff;
          font-weight: 700;
        }

        .and-nav-left-menu a.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background-color: var(--navy-active-underline);
        }

        /* MAIN CONTENT AREA (INDEX VIEW) */
        .and-main-container {
          max-width: 1240px;
          margin: 32px auto 60px;
          padding: 0 24px;
          flex: 1;
          width: 100%;
        }

        .and-main-container.and-result-container {
          max-width: 1100px;
          margin: 30px auto 60px;
        }

        .and-content-grid {
          display: grid;
          grid-template-columns: 460px 1fr;
          gap: 30px;
          align-items: start;
        }

        /* LEFT INSTRUCTIONS CARD */
        .and-instructions-card {
          background: #eaf2fb;
          border: 1px solid #cbe0f5;
          border-radius: 8px;
          padding: 28px;
        }

        .and-instructions-card h2 {
          font-size: 18px;
          font-weight: 800;
          color: #0b2545;
          margin: 0 0 12px 0;
        }

        .and-instructions-card p {
          font-size: 13.5px;
          color: var(--text-muted);
          margin: 0 0 16px 0;
          line-height: 1.6;
        }

        .and-instructions-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 0;
          padding: 0;
        }

        .and-instructions-list li {
          font-size: 13px;
          color: #334155;
          line-height: 1.5;
          position: relative;
          padding-left: 16px;
        }

        .and-instructions-list li::before {
          content: '•';
          position: absolute;
          left: 0;
          color: #0b2545;
          font-weight: bold;
        }

        /* RIGHT CHECK STATUS FORM CARD */
        .and-form-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 30px 35px;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.03);
        }

        .and-form-card h2 {
          font-size: 19px;
          font-weight: 800;
          color: #0b2545;
          margin: 0 0 22px 0;
        }

        .and-form-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          padding: 10px 14px;
          border-radius: 5px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .and-status-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .and-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .and-form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #1e293b;
        }

        .and-form-control {
          width: 100%;
          padding: 11px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          font-size: 13.5px;
          outline: none;
          background: #f8fafc;
          color: #0f172a;
          font-family: inherit;
          transition: border-color 0.2s, background 0.2s;
        }

        .and-form-control:focus {
          border-color: #2563eb;
          background: #ffffff;
        }

        /* CAPTCHA ROW */
        .and-captcha-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 4px;
          flex-wrap: wrap;
        }

        .and-captcha-box {
          background: #e2e8f0;
          padding: 8px 18px;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          font-weight: 900;
          font-size: 18px;
          letter-spacing: 5px;
          color: #1e293b;
          font-style: italic;
          user-select: none;
          border: 1px solid #cbd5e1;
          min-width: 140px;
          text-align: center;
        }

        .and-btn-refresh {
          background-color: #1e3a8a;
          color: #ffffff;
          border: none;
          padding: 8px 14px;
          border-radius: 4px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .and-btn-refresh:hover {
          background-color: #172f70;
        }

        /* ACTION BUTTONS ROW */
        .and-form-actions {
          display: flex;
          gap: 12px;
          margin-top: 10px;
        }

        .and-btn-submit {
          background-color: var(--btn-check);
          color: #ffffff;
          border: none;
          padding: 10px 32px;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s;
        }

        .and-btn-submit:hover {
          background-color: #071c35;
        }

        .and-btn-reset {
          background-color: var(--btn-reset);
          color: #ffffff;
          border: none;
          padding: 10px 24px;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s;
        }

        .and-btn-reset:hover {
          background-color: #64748b;
        }

        /* RESULT SEARCH BAR */
        .and-search-card {
          background: #ffffff;
          padding: 24px 30px;
          border-radius: 8px;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04);
          margin-bottom: 30px;
          border: 1px solid #cbd5e1;
        }

        .and-search-title {
          font-size: 16px;
          font-weight: 800;
          color: #0b2545;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .and-search-form {
          display: flex;
          gap: 12px;
        }

        .and-search-input {
          flex: 1;
          padding: 11px 16px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: 14px;
          outline: none;
          background: #f8fafc;
          color: #0f172a;
        }

        .and-search-input:focus {
          border-color: #2563eb;
          background: #ffffff;
        }

        .and-btn-search {
          background-color: #0b2545;
          color: #ffffff;
          border: none;
          padding: 0 26px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          white-space: nowrap;
        }

        .and-btn-search:hover {
          background-color: #071c35;
        }

        /* DETAILS RESULT CARD */
        .and-result-card {
          background: #ffffff;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.05);
          overflow: hidden;
        }

        .and-result-header {
          background: linear-gradient(135deg, #0b2545 0%, #1e3a8a 100%);
          color: #ffffff;
          padding: 25px 35px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .and-result-header-left h2 {
          font-size: 20px;
          font-weight: 800;
          margin: 0 0 4px 0;
        }

        .and-result-header-left p {
          font-size: 13.5px;
          color: #93c5fd;
          margin: 0;
        }

        .and-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(16, 185, 129, 0.15);
          border: 1.5px solid var(--status-green);
          color: #10b981;
          padding: 8px 20px;
          border-radius: 30px;
          font-size: 14px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .and-status-badge.expired {
          background: rgba(239, 68, 68, 0.15);
          border-color: var(--status-red);
          color: var(--status-red);
        }

        .and-result-body {
          padding: 35px;
        }

        /* APPLICANT TOP PROFILE ROW */
        .and-profile-row {
          display: flex;
          gap: 30px;
          align-items: center;
          padding-bottom: 30px;
          border-bottom: 1px solid #e2e8f0;
          margin-bottom: 30px;
        }

        .and-profile-img-box {
          width: 125px;
          height: 155px;
          border-radius: 8px;
          border: 2px solid #cbd5e1;
          object-fit: cover;
          background: #f1f5f9;
          flex-shrink: 0;
        }

        .and-profile-main-info h3 {
          font-size: 24px;
          font-weight: 900;
          color: #0b2545;
          margin: 0 0 8px 0;
        }

        .and-profile-meta-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }

        .and-meta-tag {
          background: #f1f5f9;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 700;
          color: #334155;
          border: 1px solid #e2e8f0;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        /* SECTION HEADLINE */
        .and-section-headline {
          font-size: 16px;
          font-weight: 800;
          color: #0b2545;
          margin-bottom: 18px;
          padding-bottom: 8px;
          border-bottom: 2px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* DATA GRID BOXES */
        .and-info-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 35px;
        }

        .and-info-box {
          background: #f8fafc;
          padding: 16px 20px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .and-info-label {
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          color: #64748b;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }

        .and-info-value {
          font-size: 15.5px;
          font-weight: 800;
          color: #0b2545;
          overflow-wrap: anywhere;
        }

        /* QR CODE & FOOTER CARD ROW */
        .and-result-footer-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8fafc;
          padding: 20px 25px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          margin-top: 10px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .and-qr-box-wrap {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .and-qr-code-img {
          width: 90px;
          height: 90px;
          border: 1px solid #cbd5e1;
          padding: 3px;
          background: #fff;
          border-radius: 6px;
          flex-shrink: 0;
        }

        /* LOADING & ERROR CARDS */
        .and-loading-card {
          background: #ffffff;
          border-radius: 8px;
          padding: 45px 30px;
          text-align: center;
          border: 1px solid #cbd5e1;
          color: #0b2545;
          font-weight: 700;
          font-size: 15px;
        }

        .and-error-card {
          background: #ffffff;
          border-radius: 8px;
          padding: 45px 30px;
          text-align: center;
          border: 1px solid #fee2e2;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.05);
        }

        .and-error-icon {
          width: 60px;
          height: 60px;
          background: #fee2e2;
          color: #ef4444;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 18px;
        }

        .and-error-card h3 {
          font-size: 20px;
          font-weight: 800;
          color: #991b1b;
          margin: 0 0 10px 0;
        }

        .and-error-card p {
          font-size: 14px;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto 25px;
        }

        /* FOOTER */
        .and-site-footer {
          background-color: var(--navy-header);
          color: #cbd5e1;
          padding: 18px 0;
          font-size: 13px;
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          margin-top: 50px;
        }

        .and-footer-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 24px;
        }

        .and-footer-links a {
          color: #f59e0b;
          font-weight: 600;
          transition: color 0.2s;
        }

        .and-footer-links a:hover {
          color: #fbbf24;
          text-decoration: underline;
        }

        @media (max-width: 960px) {
          .and-content-grid {
            grid-template-columns: 1fr;
          }

          .and-nav-left-menu,
          .and-nav-right-menu {
            gap: 15px;
          }
        }

        @media (max-width: 850px) {
          .and-info-grid {
            grid-template-columns: 1fr;
          }

          .and-profile-row {
            flex-direction: column;
            text-align: center;
          }

          .and-profile-meta-tags {
            justify-content: center;
          }

          .and-search-form {
            flex-direction: column;
          }

          .and-btn-search {
            justify-content: center;
            padding: 12px;
          }

          .and-form-card {
            padding: 24px 20px;
          }

          .and-result-body {
            padding: 22px 18px;
          }

          .and-result-header {
            padding: 20px;
          }
        }
      `}</style>

      {/* TOP HEADER BANNER */}
      <header className="and-top-header-banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/andorra/top.png" alt="Government of Andorra eVisa Portal" />
      </header>

      {/* NAVIGATION BAR */}
      <nav className="and-main-navbar">
        <div className="and-navbar-inner">
          <ul className="and-nav-left-menu">
            <li>
              <a href="#home" onClick={resetToHome}>
                Home
              </a>
            </li>
            <li>
              <a href="#status" className="active" onClick={resetToHome}>
                Visa Status Check
              </a>
            </li>
            <li>
              <a href="#faq" onClick={(e) => e.preventDefault()}>
                FAQ
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => e.preventDefault()}>
                Contact Us
              </a>
            </li>
          </ul>

          <ul className="and-nav-right-menu">
            <li>
              <a href="#employer" onClick={(e) => e.preventDefault()}>
                Employer Login
              </a>
            </li>
            <li>
              <a href="#job-seeker" onClick={(e) => e.preventDefault()}>
                Job Seeker
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      {view === "form" ? (
        <main className="and-main-container">
          <div className="and-content-grid">
            {/* LEFT CARD: INSTRUCTIONS */}
            <div className="and-instructions-card">
              <h2>Instructions for Visa Application Status Check</h2>
              <p>
                Welcome to the Government of Andorra eVisa Portal. Use this page
                to verify the status of your Employment Permit (D) visa.
              </p>
              <ul className="and-instructions-list">
                <li>
                  Enter your Travel Document Number. Alphabets should be in
                  upper case.
                </li>
                <li>Enter your Date of Birth in YYYY-MM-DD format.</li>
                <li>Select your Nationality from the dropdown list.</li>
                <li>Select Application ID or Visa Grant Number.</li>
                <li>Enter the displayed Captcha Code before submitting.</li>
              </ul>
            </div>

            {/* RIGHT CARD: CHECK VISA APPLICATION STATUS FORM */}
            <div className="and-form-card">
              <h2>Check Visa Application Status</h2>

              {formError && <div className="and-form-error">{formError}</div>}

              <form className="and-status-form" onSubmit={handleFormSubmit}>
                <div className="and-form-group">
                  <label>Travel Document Number</label>
                  <input
                    type="text"
                    name="passport"
                    value={passport}
                    onChange={(e) => setPassport(e.target.value)}
                    className="and-form-control"
                    placeholder="Enter Travel Document Number"
                  />
                </div>

                <div className="and-form-group">
                  <label>Date of Birth (YYYY-MM-DD)</label>
                  <input
                    type="text"
                    name="dob"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="and-form-control"
                    placeholder="Enter Date of Birth in YYYY-MM-DD format."
                  />
                </div>

                <div className="and-form-group">
                  <label>Nationality</label>
                  <select
                    name="nationality"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="and-form-control"
                  >
                    <option value="">Select Nationality</option>
                    <option value="BANGLADESH">BANGLADESH</option>
                    <option value="INDIA">INDIA</option>
                    <option value="PAKISTAN">PAKISTAN</option>
                    <option value="NEPAL">NEPAL</option>
                    <option value="SRI LANKA">SRI LANKA</option>
                  </select>
                </div>

                <div className="and-form-group">
                  <label>Search By</label>
                  <select
                    name="search_by"
                    value={searchBy}
                    onChange={(e) =>
                      setSearchBy(e.target.value === "app_id" ? "app_id" : "grant")
                    }
                    className="and-form-control"
                  >
                    <option value="grant">Visa Grant Number</option>
                    <option value="app_id">Application ID</option>
                  </select>
                </div>

                <div className="and-form-group">
                  <label>
                    {searchBy === "app_id"
                      ? "Application ID"
                      : "Visa Grant Number"}
                  </label>
                  <input
                    type="text"
                    name="keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="and-form-control"
                    placeholder={
                      searchBy === "app_id"
                        ? "Enter Application ID."
                        : "Enter Visa Grant Number."
                    }
                  />
                </div>

                <div className="and-form-group">
                  <label>Verification Code</label>
                  <div className="and-captcha-row">
                    <div className="and-captcha-box" aria-label="Captcha code">
                      {captchaCode || "------"}
                    </div>
                    <button
                      type="button"
                      className="and-btn-refresh"
                      onClick={refreshCaptcha}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                        <path d="M21 3v5h-5" />
                      </svg>
                      Refresh
                    </button>
                  </div>
                  <input
                    type="text"
                    name="captcha"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="and-form-control"
                    placeholder="Enter Captcha"
                  />
                </div>

                <div className="and-form-actions">
                  <button type="submit" className="and-btn-submit">
                    Check
                  </button>
                  <button
                    type="button"
                    className="and-btn-reset"
                    onClick={handleFormReset}
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      ) : (
        <main className="and-main-container and-result-container">
          {/* TOP SEARCH BAR */}
          <div className="and-search-card">
            <div className="and-search-title">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              Search by Travel Document Number, Visa Grant Number or Application ID
            </div>
            <form onSubmit={handleTopSearchSubmit} className="and-search-form">
              <input
                type="text"
                value={resultQuery}
                onChange={(e) => setResultQuery(e.target.value)}
                className="and-search-input"
                placeholder="Enter Travel Document Number, Visa Grant Number or Application ID..."
              />
              <button type="submit" className="and-btn-search">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                Check Visa Status
              </button>
            </form>
          </div>

          {loading ? (
            <div className="and-loading-card">
              Checking Andorra E-Visa record...
            </div>
          ) : record ? (
            /* VERIFIED DETAILS RESULT CARD */
            <div className="and-result-card">
              <div className="and-result-header">
                <div className="and-result-header-left">
                  <h2>Government of Andorra — Verified E-Visa Record</h2>
                  <p>
                    Departament de Migració i Afers Exteriors / Department of
                    Migration and Foreign Affairs
                  </p>
                </div>
                <div
                  className={`and-status-badge${isExpired ? " expired" : ""}`}
                >
                  {isExpired ? (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                    </svg>
                  ) : (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  )}
                  {displayStatus}
                </div>
              </div>

              <div className="and-result-body">
                {/* APPLICANT PROFILE TOP ROW */}
                <div className="and-profile-row">
                  {photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={photoUrl}
                      className="and-profile-img-box"
                      alt="Applicant Photo"
                    />
                  ) : (
                    <div
                      className="and-profile-img-box"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#64748b",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      No Photo
                    </div>
                  )}

                  <div className="and-profile-main-info">
                    <h3>{(fullName || "-").toUpperCase()}</h3>
                    <div
                      style={{
                        fontSize: "14.5px",
                        color: "#475569",
                        fontWeight: 600,
                      }}
                    >
                      Passport No:{" "}
                      <strong style={{ color: "#0b2545" }}>
                        {passportNumber || "-"}
                      </strong>{" "}
                      | Nationality:{" "}
                      <strong>{(recNationality || "-").toUpperCase()}</strong>
                    </div>
                    <div className="and-profile-meta-tags">
                      <span className="and-meta-tag">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.2"
                          aria-hidden="true"
                        >
                          <rect x="4" y="2" width="16" height="20" rx="2" />
                          <circle cx="12" cy="10" r="3" />
                          <path d="M8 17h8" />
                        </svg>
                        Travel Doc: {passportNumber || "-"}
                      </span>
                      <span className="and-meta-tag">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.2"
                          aria-hidden="true"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                          <path d="M14 2v6h6" />
                          <path d="M8 13h8M8 17h5" />
                        </svg>
                        Grant No: {visaGrantNumber || "-"}
                      </span>
                      <span className="and-meta-tag">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.2"
                          aria-hidden="true"
                        >
                          <rect x="2" y="5" width="20" height="14" rx="2" />
                          <circle cx="8" cy="12" r="2" />
                          <path d="M14 10h4M14 14h4" />
                        </svg>
                        App ID: {applicationId || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* PERSONAL DETAILS SECTION */}
                <div className="and-section-headline">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <circle cx="9" cy="7" r="4" />
                    <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                    <path d="m16 11 2 2 4-4" />
                  </svg>
                  Applicant Personal Details
                </div>

                <div className="and-info-grid">
                  <div className="and-info-box">
                    <div className="and-info-label">Surname (Cognom)</div>
                    <div className="and-info-value">
                      {(surname || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">
                      Given Name(s) (Nom(s) de pila)
                    </div>
                    <div className="and-info-value">
                      {(givenNames || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">
                      Date of Birth (Data de naixement)
                    </div>
                    <div className="and-info-value">{dateOfBirth || "-"}</div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">Sex (Sexe)</div>
                    <div className="and-info-value">
                      {(sex || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">
                      Nationality (Nacionalitat)
                    </div>
                    <div className="and-info-value">
                      {(recNationality || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">Travel Document Number</div>
                    <div
                      className="and-info-value"
                      style={{ color: "#2563eb" }}
                    >
                      {passportNumber || "-"}
                    </div>
                  </div>
                </div>

                {/* APPLICATION & VISA AUTHORIZATION DETAILS */}
                <div className="and-section-headline">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                  </svg>
                  Application &amp; E-Visa Grant Authorization Details
                </div>

                <div className="and-info-grid">
                  <div className="and-info-box">
                    <div className="and-info-label">Application ID</div>
                    <div className="and-info-value">{applicationId || "-"}</div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">Date of Application</div>
                    <div className="and-info-value">
                      {applicationDate || "-"}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">To Visit the Territory</div>
                    <div className="and-info-value">
                      {(toVisitTerritory || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">
                      E-Visa Category &amp; Type
                    </div>
                    <div
                      className="and-info-value"
                      style={{ color: "#2563eb" }}
                    >
                      {visaCategoryType || "-"}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">E-Visa Grant Number</div>
                    <div
                      className="and-info-value"
                      style={{ color: "#2563eb" }}
                    >
                      {visaGrantNumber || "-"}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">E-Visa Grant Date</div>
                    <div className="and-info-value">{visaGrantDate || "-"}</div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">Employer (Empresari)</div>
                    <div className="and-info-value">
                      {(employerName || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">Category / Occupation</div>
                    <div className="and-info-value">
                      {(category || "-").toUpperCase()}
                    </div>
                  </div>

                  <div className="and-info-box">
                    <div className="and-info-label">E-Visa Validity Period</div>
                    <div
                      className="and-info-value"
                      style={{ color: "#10b981" }}
                    >
                      {visaValidity || "-"}
                    </div>
                  </div>
                </div>

                {/* VERIFICATION QR CODE ROW */}
                <div className="and-result-footer-row">
                  <div className="and-qr-box-wrap">
                    {qrUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={qrUrl}
                        className="and-qr-code-img"
                        alt="QR Code"
                      />
                    )}
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#0b2545",
                        }}
                      >
                        Verified via Government of Andorra eVisa Portal
                      </div>
                      <div style={{ fontSize: "12.5px", color: "#64748b" }}>
                        Record ID: #{shortId} | Status: {displayStatus}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ERROR CARD */
            <div className="and-error-card">
              <div className="and-error-icon">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
              </div>
              <h3>Visa Verification Record Not Found</h3>
              <p>{errorMessage}</p>
              <button
                type="button"
                onClick={resetToHome}
                className="and-btn-search"
                style={{
                  display: "inline-flex",
                  padding: "12px 28px",
                }}
              >
                Return to Status Check
              </button>
            </div>
          )}
        </main>
      )}

      {/* FOOTER */}
      <footer className="and-site-footer">
        <div className="and-footer-inner">
          <span className="and-footer-links">
            © Government of Andorra — eVisa Portal 2025 |{" "}
            <a href="#privacy" onClick={(e) => e.preventDefault()}>
              Privacy Policy
            </a>{" "}
            |{" "}
            <a href="#terms" onClick={(e) => e.preventDefault()}>
              Terms of Service
            </a>{" "}
            |{" "}
            <a href="#contact" onClick={(e) => e.preventDefault()}>
              Contact Us
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export function AndorraVerify({
  categorySlug = "andorra",
}: {
  categorySlug?: string;
}) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 32, textAlign: "center" }}>Loading...</div>
      }
    >
      <AndorraVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
