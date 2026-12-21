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

function formatAmDate(val?: string): string {
  const s = (val || "").trim();
  if (!s) return "";
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return s;
}

const ACCORDION_ITEMS: { q: string; body: React.ReactNode }[] = [
  {
    q: "Can I check my Armenia visa status on the Atlys tool for free?",
    body: (
      <p>
        <strong>Yes</strong>, the Atlys Armenia visa status tracking tool is
        absolutely <strong>free</strong>!
      </p>
    ),
  },
  {
    q: "What information do I need to check my Armenia visa application?",
    body: (
      <>
        <p>
          You only need the visa application ID to check your Armenia e-visa
          status.
        </p>
        <p>
          The Armenia visa application ID is in the confirmation email you
          received after successfully paying the e-visa fee.
        </p>
      </>
    ),
  },
  {
    q: 'My Armenia e-visa status is still showing "in process." What can I do?',
    body: (
      <>
        <p>
          If your Armenia e-visa status is still showing &quot;in process,&quot;
          there might be two possible scenarios:
        </p>
        <ul>
          <li>
            <strong>Still within the processing window:</strong> Generally,
            Armenian e-visa applications are processed within 3 working days of
            being submitted. So, it&apos;s normal for the status to remain
            &quot;in process&quot; during this period.
          </li>
          <li>
            <strong>Processing delays:</strong> If the status remains unchanged
            even after the processing time is over, check your email&apos;s spam
            or junk folder to see if you have missed any updates. If there are
            no updates, contact the e-visa support team of the application
            platform through which you applied.
          </li>
        </ul>
      </>
    ),
  },
  {
    q: "What is the Armenia visa processing time?",
    body: <p>The Armenia e-visa processing time is up to 3 working days.</p>,
  },
  {
    q: "What should I do if my Armenia visa application is rejected?",
    body: (
      <>
        <p>
          If your Armenia e-visa application is rejected, you can easily reapply
          after trying to understand and address the reason for rejection.
        </p>
        <p>
          Some of the common visa rejection reasons include providing inaccurate
          information, invalid passport, and uploading outdated photograph. Once
          you have identified and addressed the issue, reapply.
        </p>
      </>
    ),
  },
];

function OfficePinIcon() {
  return (
    <svg
      fill="none"
      height="16"
      viewBox="0 0 24 24"
      width="16"
      aria-hidden="true"
    >
      <path
        clipRule="evenodd"
        d="M12 2C7 2 3 5.5 3 10.5C3 18.3518 10 21.9998 12 21.9998C14 21.9998 21 18.3518 21 10.5C21 5.5 17 2 12 2ZM12 14C13.6569 14 15 12.6569 15 11C15 9.34315 13.6569 8 12 8C10.3431 8 9 9.34315 9 11C9 12.6569 10.3431 14 12 14Z"
        fill="currentColor"
        fillRule="evenodd"
        opacity="0.12"
      />
      <path
        d="M3 10.5C3 5.5 7 2 12 2C17 2 21 5.5 21 10.5C21 18.3518 14 21.9998 12 21.9998C10 21.9998 3 18.3518 3 10.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M15 11C15 12.6569 13.6569 14 12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function ArmeniaVerifyInner({
  categorySlug = "armenia",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();

  const [view, setView] = useState<"home" | "result">("home");
  const [keyword, setKeyword] = useState("");
  const [openAcc, setOpenAcc] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; keyword?: string }) {
    setView("result");
    setLoading(true);
    setErrorMessage("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.keyword) qs.set("q", params.keyword);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMessage(
          data.message ||
            "No record found. Please check your details and try again."
        );
        return;
      }
      setRecord(data.record);
    } catch {
      setErrorMessage("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const urlKeyword = (
      searchParams.get("keyword") ||
      searchParams.get("q") ||
      searchParams.get("passport") ||
      searchParams.get("visa") ||
      ""
    ).trim();

    if (id || urlKeyword) {
      setKeyword(urlKeyword);
      runSearch({ id, keyword: urlKeyword });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("home");
    setRecord(null);
    setErrorMessage("");
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = keyword.trim();
    if (!q) {
      setErrorMessage("Please enter Application ID or Passport Number.");
      setView("result");
      return;
    }
    runSearch({ keyword: q });
  }

  function toggleAcc(idx: number) {
    setOpenAcc((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  // Record field extraction matching visaguro-next Armenia config & PHP remarks
  const ticketNumber = record
    ? pick(record, ["visaNumber"], ["visaNumber", "ticketNumber"])
    : "";
  const rawRef = record
    ? pick(
        record,
        ["refNumber"],
        ["application", "applicationId", "bookingReference"]
      )
    : "";
  const applicationId = rawRef && rawRef !== ticketNumber ? rawRef : "";
  const passportNumber = record
    ? pick(record, ["passportNumber"], ["passportNumber", "passport_number"])
    : "";
  const firstName = record ? pick(record, ["fullName"], ["name"]) : "";
  const surname = record ? pick(record, [], ["surname"]) : "";
  const visaType = record ? pick(record, ["visaType"], ["visaType"]) : "";
  const entryType = record
    ? pick(record, [], ["entryType", "numberOfEntries"]) || "Single"
    : "Single";
  const citizenship = record
    ? pick(record, ["nationality"], ["Citizenship", "citizenship"])
    : "";
  const submittedOn = record
    ? formatAmDate(pick(record, [], ["SubmittedOn", "submittedOn"]))
    : "";
  const visaValidFrom = record
    ? formatAmDate(pick(record, [], ["VisaValidFrom", "visaValidFrom"]))
    : "";
  const durationOfStay = record
    ? pick(record, [], ["durationOfStay"])
    : "";
  const visaIssuedBy = record ? pick(record, [], ["visaIssuedBy"]) : "";
  const visaIssuedOn = record
    ? formatAmDate(
        pick(record, ["issueDate"], ["VisaIssuedOn", "visaIssuedOn"])
      )
    : "";
  const untilDate = record
    ? formatAmDate(pick(record, ["expireDate"], ["Until", "until"]))
    : "";
  const applicantImageUrl = record?.applicantImage?.url || "";

  return (
    <div className="atl-root">
      <style>{`
        .atl-root {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background: #fff;
          color: #1f2937;
          line-height: 1.6;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .atl-root.atl-result-mode {
          background: #edf2f7;
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
        }
        .atl-root *, .atl-root *::before, .atl-root *::after {
          box-sizing: border-box;
        }
        .atl-root a {
          text-decoration: none;
          color: inherit;
        }
        .atl-root img {
          max-width: 100%;
          height: auto;
        }

        /* ===== NAVBAR ===== */
        .atl-nav {
          background: #fff;
          border-bottom: 1px solid #e5e7eb;
          position: sticky;
          top: 0;
          z-index: 200;
        }
        .atl-nav-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }
        .atl-nav-left {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .atl-logo {
          display: flex;
          align-items: baseline;
          gap: 2px;
          text-decoration: none;
          cursor: pointer;
        }
        .atl-nav-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .atl-on-time {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #2563eb;
          line-height: 1.2;
        }
        .atl-on-time svg {
          width: 20px;
          height: 20px;
        }
        .atl-user-icon {
          width: 32px;
          height: 32px;
          border: 2px solid #d1d5db;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .atl-user-icon svg {
          width: 18px;
          height: 18px;
          color: #6b7280;
        }

        /* ===== HERO ===== */
        .atl-hero {
          background: #fff;
          padding: 56px 24px 72px;
        }
        .atl-hero-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 60px;
          align-items: flex-start;
        }
        .atl-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 32px;
          font-size: 14px;
          color: #9ca3af;
          flex-wrap: wrap;
        }
        .atl-breadcrumb a { color: #6b7280; }
        .atl-breadcrumb a:hover { color: #111; }
        .atl-flag {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
          background: #fff;
        }
        .atl-flag img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .atl-hero-title {
          font-size: 42px;
          font-weight: 800;
          color: #111;
          line-height: 1.12;
          margin: 0 0 20px 0;
          letter-spacing: -0.5px;
        }
        .atl-hero-desc {
          font-size: 16px;
          color: #6b7280;
          line-height: 1.7;
          max-width: 480px;
          margin: 0;
        }
        .atl-hero-desc strong { color: #111; }

        /* ===== STATUS CARD ===== */
        .atl-status-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 32px 28px;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
        }
        .atl-stepper {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          margin-bottom: 28px;
        }
        .atl-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .atl-step-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
        }
        .atl-step-circle.active { background: #2563eb; color: #fff; }
        .atl-step-circle.inactive { background: #e5e7eb; color: #9ca3af; }
        .atl-step-label { font-size: 12px; font-weight: 600; color: #6b7280; }
        .atl-step-label.active-label { color: #2563eb; }
        .atl-step-line {
          width: 80px;
          height: 0;
          border-top: 2px dashed #d1d5db;
          margin: 0 12px 22px;
        }
        .atl-field-label {
          font-size: 12px;
          font-weight: 700;
          color: #111;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 10px;
        }
        .atl-field-label .req { color: #dc2626; }
        .atl-status-input {
          width: 100%;
          padding: 14px 0;
          border: none;
          border-bottom: 1px solid #d1d5db;
          font-size: 15px;
          color: #111;
          outline: none;
          background: transparent;
          margin-bottom: 24px;
        }
        .atl-status-input::placeholder { color: #9ca3af; }
        .atl-status-input:focus { border-bottom-color: #2563eb; }
        .atl-status-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin: 0 auto;
          padding: 14px 36px;
          background: #6b7280;
          color: #fff;
          border: none;
          border-radius: 40px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .atl-status-btn:hover { background: #4b5563; }
        .atl-status-btn .arrow { font-size: 18px; }

        /* ===== COMMUNITY ===== */
        .atl-community { background: #f9fafb; padding: 72px 24px; }
        .atl-comm-inner { max-width: 1200px; margin: 0 auto; }
        .atl-comm-title {
          font-size: 36px;
          font-weight: 800;
          color: #111;
          line-height: 1.2;
          text-align: center;
          margin: 0 0 56px 0;
        }
        .atl-comm-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 0;
          align-items: start;
        }
        .atl-comm-features {
          display: flex;
          flex-direction: column;
          grid-column: 1 / 3;
        }
        .atl-comm-features-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          margin-bottom: 32px;
        }
        .atl-comm-feature, .atl-comm-feature-single { padding: 0 8px; }
        .atl-comm-feature-single { margin-bottom: 32px; }
        .atl-comm-feature h4, .atl-comm-feature-single h4 {
          font-size: 17px;
          font-weight: 700;
          color: #111;
          margin: 0 0 8px 0;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .atl-comm-feature-line {
          width: 100%;
          height: 1px;
          background: #e5e7eb;
          margin-bottom: 12px;
        }
        .atl-comm-feature p, .atl-comm-feature-single p {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.6;
          margin: 0;
        }
        .atl-comm-phone {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .atl-phone-img {
          width: 280px;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }
        .atl-btn-explore {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 14px 48px;
          background: #4f46e5;
          color: #fff;
          border-radius: 40px;
          font-size: 15px;
          font-weight: 600;
          width: 100%;
          margin-top: 8px;
          transition: background 0.2s;
        }
        .atl-btn-explore:hover { background: #4338ca; }

        /* ===== FAQ ===== */
        .atl-faq { background: #fff; padding: 72px 24px; }
        .atl-faq-inner { max-width: 800px; margin: 0 auto; }
        .atl-faq-title {
          font-size: 32px;
          font-weight: 800;
          color: #111;
          text-align: center;
          margin: 0 0 32px 0;
        }
        .atl-faq-intro {
          font-size: 15px;
          color: #4b5563;
          line-height: 1.8;
          margin: 0 0 24px 0;
        }
        .atl-faq-intro strong { color: #111; }
        .atl-tip-box {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px 20px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          margin-bottom: 40px;
          font-size: 14px;
          color: #15803d;
          line-height: 1.7;
        }
        .atl-tip-icon { font-size: 18px; flex-shrink: 0; margin-top: 2px; }
        .atl-faq-heading {
          font-size: 22px;
          font-weight: 800;
          color: #111;
          margin: 0 0 6px 0;
        }
        .atl-faq-underline {
          width: 40px;
          height: 3px;
          background: #2563eb;
          border-radius: 2px;
          margin-bottom: 20px;
        }
        .atl-faq-text {
          font-size: 15px;
          color: #4b5563;
          line-height: 1.8;
          margin: 0 0 16px 0;
        }
        .atl-faq-text strong { color: #111; }
        .atl-faq-steps {
          list-style: none;
          padding: 0;
          margin: 0 0 16px 0;
        }
        .atl-faq-steps li {
          position: relative;
          padding-left: 24px;
          margin-bottom: 10px;
          font-size: 15px;
          color: #4b5563;
          line-height: 1.7;
        }
        .atl-faq-steps li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 8px;
          width: 0;
          height: 0;
          border-top: 5px solid transparent;
          border-bottom: 5px solid transparent;
          border-left: 8px solid #111;
        }
        .atl-faq-steps li strong { color: #111; }
        .atl-faq-status { margin-bottom: 16px; }
        .atl-faq-status p {
          font-size: 15px;
          color: #4b5563;
          line-height: 1.8;
          margin: 0 0 8px 0;
        }
        .atl-faq-status p strong { color: #111; }
        .atl-faq-section { margin-bottom: 40px; }

        /* Accordion */
        .atl-acc { border-bottom: 1px solid #e5e7eb; }
        .atl-acc-q {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 0;
          cursor: pointer;
          user-select: none;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          font-family: inherit;
        }
        .atl-acc-q h3 {
          font-size: 16px;
          font-weight: 700;
          color: #111;
          margin: 0;
        }
        .atl-acc-toggle {
          font-size: 18px;
          color: #9ca3af;
          flex-shrink: 0;
          transition: transform 0.2s;
        }
        .atl-acc.open .atl-acc-toggle { transform: rotate(180deg); }
        .atl-acc-body {
          display: none;
          padding: 0 0 20px;
          font-size: 15px;
          color: #4b5563;
          line-height: 1.8;
        }
        .atl-acc.open .atl-acc-body { display: block; }
        .atl-acc-body p { margin: 0 0 10px 0; }
        .atl-acc-body p:last-child { margin-bottom: 0; }
        .atl-acc-body strong { color: #111; }
        .atl-acc-body ul {
          margin: 8px 0;
          padding: 0;
          list-style: none;
        }
        .atl-acc-body ul li {
          position: relative;
          padding-left: 24px;
          margin-bottom: 8px;
          line-height: 1.7;
        }
        .atl-acc-body ul li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 8px;
          width: 0;
          height: 0;
          border-top: 5px solid transparent;
          border-bottom: 5px solid transparent;
          border-left: 8px solid #111;
        }

        /* ===== REVIEW / HISTORY ===== */
        .atl-review {
          background: #fff;
          padding: 48px 24px 56px;
          border-top: 1px dashed #d1d5db;
        }
        .atl-review-inner { max-width: 800px; margin: 0 auto; }
        .atl-review-title {
          font-size: 20px;
          font-weight: 800;
          color: #111;
          margin: 0 0 20px 0;
        }
        .atl-history-tab {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 700;
          color: #111;
          padding-bottom: 8px;
          border-bottom: 3px solid #2563eb;
          margin-bottom: 20px;
        }
        .atl-history-desc {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.7;
          margin: 0 0 28px 0;
        }
        .atl-timeline { position: relative; padding-left: 20px; }
        .atl-timeline::before {
          content: '';
          position: absolute;
          left: 5px;
          top: 6px;
          bottom: 6px;
          width: 2px;
          background: #2563eb;
        }
        .atl-timeline-item { position: relative; margin-bottom: 24px; }
        .atl-timeline-item:last-child { margin-bottom: 0; }
        .atl-timeline-dot {
          position: absolute;
          left: -20px;
          top: 4px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #2563eb;
          border: 2px solid #fff;
          box-shadow: 0 0 0 2px #2563eb;
        }
        .atl-timeline-date {
          font-size: 15px;
          font-weight: 700;
          color: #111;
          margin-bottom: 4px;
        }
        .atl-timeline-meta {
          font-size: 13px;
          color: #6b7280;
          line-height: 1.6;
        }
        .atl-timeline-meta strong { color: #374151; }
        .atl-timeline-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 600;
          color: #2563eb;
          margin-bottom: 4px;
        }
        .atl-view-history {
          display: inline-block;
          margin-top: 16px;
          font-size: 14px;
          color: #2563eb;
          font-weight: 500;
        }
        .atl-view-history:hover { text-decoration: underline; }

        /* ===== CHECK-STATUS RESULT VIEW ===== */
        .am-wrap {
          max-width: 980px;
          margin: 24px auto;
          padding: 0 16px;
          flex: 1;
          width: 100%;
        }
        .am-screen-actions {
          position: fixed;
          top: 80px;
          left: 20px;
          display: flex;
          gap: 12px;
          z-index: 1000;
        }
        .am-act-btn {
          width: 42px;
          height: 42px;
          border: none;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          font-size: 20px;
          cursor: pointer;
          color: #fff;
        }
        .am-act-back { background: #334155; }
        .am-act-print { background: #0066cc; }
        .am-page-scroll {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .am-page {
          position: relative;
          width: 230mm;
          height: 297mm;
          overflow: hidden;
          margin: 14px auto;
          background: #fff;
          box-shadow: 0 6px 24px rgba(15, 23, 42, 0.08);
        }
        .am-overlay {
          position: absolute;
          color: #000;
          font-weight: 700;
          line-height: 1.15;
          font-size: 15px;
          letter-spacing: 0.2px;
          font-family: Arial, sans-serif;
        }
        .am-page-bottom-link {
          text-align: center;
          padding: 10px 0;
          font-size: 11px;
          color: #666;
          margin-top: 5px;
        }
        .am-page-bottom-link a {
          color: #0066cc;
          text-decoration: none;
          cursor: pointer;
        }
        .am-page-bottom-link a:hover { text-decoration: underline; }

        .am-search-section {
          background: #fff;
          border-radius: 8px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          width: 100%;
          padding: 48px 32px;
          margin: 40px auto;
        }
        .am-search-section h1 {
          font-size: 28px;
          margin: 0 0 8px 0;
          color: #1a1a1a;
          text-align: center;
        }
        .am-search-section p {
          font-size: 14px;
          color: #666;
          text-align: center;
          margin: 0 0 32px 0;
          line-height: 1.6;
        }
        .am-form-group { margin-bottom: 20px; }
        .am-form-group label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
          color: #1a1a1a;
        }
        .am-form-group input {
          width: 100%;
          padding: 14px;
          border: 2px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          font-family: inherit;
          color: #000;
          transition: all 0.2s ease;
          text-transform: uppercase;
        }
        .am-form-group input:focus {
          outline: none;
          border-color: #c41e3a;
          box-shadow: 0 0 0 3px rgba(196, 30, 58, 0.1);
        }
        .am-error {
          background: #fee;
          color: #c41e3a;
          padding: 12px;
          border-radius: 4px;
          font-size: 13px;
          margin-bottom: 20px;
          border-left: 4px solid #c41e3a;
          text-align: center;
        }
        .am-form-submit {
          width: 100%;
          padding: 14px;
          background: #c41e3a;
          color: #fff;
          border: none;
          border-radius: 4px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .am-form-submit:hover {
          background: #a01830;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
        }
        .am-info-box {
          background: #f9f9f9;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          padding: 16px;
          margin-top: 32px;
          font-size: 13px;
          color: #666;
          line-height: 1.6;
        }
        .am-info-box strong { color: #1a1a1a; }

        /* ===== FOOTER ===== */
        .atl-footer {
          background: #fff;
          border-top: 1px solid #e5e7eb;
          padding: 48px 24px 24px;
        }
        .atl-footer-inner { max-width: 1200px; margin: 0 auto; }
        .atl-footer-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1.2fr;
          gap: 40px;
          margin-bottom: 32px;
        }
        .atl-footer-col h5 {
          font-size: 14px;
          font-weight: 700;
          color: #111;
          margin: 0 0 16px 0;
        }
        .atl-footer-col a {
          display: block;
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 10px;
          transition: color 0.15s;
        }
        .atl-footer-col a:hover { color: #111; }
        .atl-footer-offices .office-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 13px;
          color: #6b7280;
          line-height: 1.5;
        }
        .atl-footer-offices .office-icon {
          flex-shrink: 0;
          margin-top: 2px;
          color: #9ca3af;
        }
        .atl-footer-badges {
          display: flex;
          gap: 8px;
          margin-top: 24px;
          flex-wrap: wrap;
        }
        .atl-badge-placeholder {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          background: #111;
          color: #fff;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
        }
        .atl-footer-bottom {
          border-top: 1px solid #e5e7eb;
          padding-top: 20px;
          font-size: 13px;
          color: #6b7280;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 20px;
        }
        .atl-footer-bottom a { color: #6b7280; }
        .atl-footer-bottom a:hover { color: #111; }

        @media (max-width: 900px) {
          .atl-hero-inner { grid-template-columns: 1fr; gap: 32px; }
          .atl-comm-grid { grid-template-columns: 1fr; }
          .atl-comm-features { grid-column: auto; }
          .atl-comm-features-row { grid-template-columns: 1fr; }
          .atl-comm-phone { display: none; }
          .atl-footer-grid { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 600px) {
          .atl-hero-title { font-size: 30px; }
          .atl-comm-title { font-size: 26px; }
          .atl-faq-title { font-size: 24px; }
          .atl-footer-grid { grid-template-columns: 1fr; }
        }
        @media print {
          @page { size: A4 portrait; margin: 0; }
          .atl-nav,
          .atl-footer,
          .am-screen-actions,
          .am-page-bottom-link {
            display: none !important;
          }
          .atl-root.atl-result-mode {
            background: #fff !important;
          }
          .am-wrap {
            max-width: none;
            margin: 0;
            padding: 0;
          }
          .am-page-scroll { overflow: visible; }
          .am-page {
            box-shadow: none;
            border: none;
            border-radius: 0;
            width: 230mm;
            height: 297mm;
            margin: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      {/* ===== NAVBAR ===== */}
      <nav className="atl-nav">
        <div className="atl-nav-inner">
          <div className="atl-nav-left">
            <a href="#home" onClick={resetHome} className="atl-logo">
              <svg
                fill="none"
                height="50"
                viewBox="0 0 103 30"
                width="120"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Atlys Visa Status"
              >
                <g clipPath="url(#am_clip0_5059_112)">
                  <path
                    d="M56.3146 10.0911L60.2314 6.19462H61.9684C62.2427 6.19462 62.519 6.13412 62.7767 6.01475L62.9457 5.92605C63.1727 5.8214 63.3133 5.60244 63.3133 5.35404C63.3133 5.10563 63.1727 4.88667 62.9555 4.78664L62.7675 4.68871C62.519 4.57397 62.2431 4.51345 61.9685 4.51345H60.2315L56.3155 0.6182C56.116 0.419829 55.8511 0.310547 55.5689 0.310547H55.0737C54.9963 0.310547 54.9254 0.352569 54.8886 0.419829C54.8514 0.487069 54.8539 0.569459 54.8962 0.634178L57.4478 4.59499C56.8086 4.63408 56.2749 4.68703 55.6255 4.75175L54.96 4.81858L53.9827 3.34714C53.943 3.28788 53.8771 3.25258 53.8061 3.25258H53.3836C53.3198 3.25258 53.2589 3.28158 53.2188 3.33117C53.1782 3.38119 53.163 3.44632 53.1769 3.5081L53.5898 5.35404L53.1769 7.19995C53.1736 7.21508 53.1719 7.23022 53.1719 7.24531C53.1719 7.29284 53.1879 7.33903 53.2184 7.37687C53.2589 7.42647 53.3198 7.45545 53.3836 7.45545H53.8061C53.8771 7.45545 53.9434 7.42015 53.9823 7.3609L54.9583 5.88946L55.6259 5.95628C56.2745 6.02102 56.8077 6.07395 57.447 6.11304L54.8962 10.0738C54.854 10.139 54.8519 10.221 54.8886 10.2878C54.9254 10.3555 54.9964 10.3975 55.0737 10.3975H55.5689C55.8511 10.3975 56.116 10.2887 56.3146 10.0911Z"
                    fill="currentColor"
                  />
                  <path
                    d="M4.68488 23.3187C6.42737 23.3187 7.83795 22.5527 8.66771 21.4747H8.75069L8.97195 23.0067H12.0421C11.9038 22.1556 11.8484 20.9357 11.8484 19.6874V14.6944C11.8484 11.6872 10.6038 8.87861 6.28908 8.87861C4.15937 8.87861 2.41688 9.47437 1.42117 10.0985L2.08498 12.3681C2.99771 11.7723 4.38064 11.3468 5.70825 11.3468C8.08688 11.3468 8.44644 12.8503 8.44644 13.7582V13.9851C3.46791 13.9568 0.453125 15.7157 0.453125 19.2051C0.453125 21.3045 1.97434 23.3187 4.68488 23.3187ZM5.76356 20.8222C4.68488 20.8222 3.82747 20.1981 3.82747 18.8363C3.82747 16.737 6.12313 16.198 8.52942 16.2547V18.1555C8.52942 18.3824 8.50176 18.6661 8.41878 18.9214C8.11454 19.9144 7.11883 20.8222 5.76356 20.8222ZM19.8418 23.2903C20.9204 23.2903 21.8055 23.1485 22.3034 22.9499L22.2481 20.2832C21.9438 20.3683 21.5013 20.4534 20.9204 20.4534C19.6205 20.4534 19.178 19.5739 19.178 17.9001V11.8007H22.414V9.19067H19.178V5.2473L15.8589 6.07002V9.19067H13.9228V11.8007H15.8589V18.2973C15.8589 20.113 16.1908 21.3612 16.91 22.1556C17.5461 22.8648 18.5971 23.2903 19.8418 23.2903ZM28.4159 23.0067V2.86426H24.9862V23.0067H28.4159ZM32.3158 29.2763C33.1732 29.1628 34.5561 28.7089 35.8837 27.489C37.4879 26.0706 38.7325 23.7726 40.5857 18.6094L43.96 9.19067H40.3091L38.207 16.5668C37.9581 17.4746 37.7092 18.4959 37.4879 19.2902H37.4049C37.2113 18.4959 36.9347 17.4462 36.6581 16.5951L34.2242 9.19067H30.4903L35.4135 21.8719C35.5795 22.2123 35.6071 22.4109 35.6071 22.5527C35.6071 22.723 35.5241 22.9215 35.3859 23.1769C34.9157 24.1131 34.1689 24.9358 33.5327 25.3613C32.8413 25.872 32.1221 26.184 31.5413 26.3259L32.3158 29.2763ZM48.8556 23.2903C52.4235 23.2903 54.332 21.4747 54.332 18.9782C54.3043 16.9356 53.1703 15.6589 50.7363 14.7511C49.0215 14.127 48.3854 13.7014 48.3854 12.822C48.3854 11.9709 49.0492 11.3751 50.2661 11.3751C51.4555 11.3751 52.5342 11.829 53.115 12.1695L53.7788 9.70132C53.0043 9.27578 51.7044 8.87861 50.2108 8.87861C47.0854 8.87861 45.1217 10.7794 45.1217 13.2191C45.094 14.8362 46.2003 16.3114 48.8279 17.2476C50.4874 17.8434 51.0406 18.3257 51.0406 19.2619C51.0406 20.1697 50.3768 20.7938 48.8832 20.7938C47.6662 20.7938 46.2003 20.2832 45.4259 19.8009L44.7621 22.3258C45.7578 22.8932 47.2237 23.2903 48.8556 23.2903Z"
                    fill="currentColor"
                  />
                  <path
                    d="M52.5049 6.29191V4.71582L29.7634 4.71582V6.29191L52.5049 6.29191Z"
                    fill="#5351F3"
                  />
                </g>
                <g>
                  <path d="M62.8666 8.79237L64.2386 13.2859H64.2896L65.6616 8.79237H67.3212L65.2512 14.9275H63.277L61.207 8.79237H62.8666Z" fill="#5351F3" />
                  <path d="M69.6333 8.79237V14.9275H68.1504V8.79237H69.6333Z" fill="#5351F3" />
                  <path d="M74.0491 10.6317C74.0292 10.412 73.9403 10.2413 73.7825 10.1195C73.6267 9.99563 73.4041 9.93372 73.1145 9.93372C72.9228 9.93372 72.763 9.95869 72.6352 10.0086C72.5074 10.0585 72.4115 10.1274 72.3476 10.2153C72.2837 10.3012 72.2507 10.4 72.2487 10.5119C72.2447 10.6038 72.2627 10.6846 72.3027 10.7545C72.3446 10.8244 72.4045 10.8863 72.4824 10.9403C72.5623 10.9922 72.6581 11.0381 72.77 11.0781C72.8818 11.118 73.0076 11.153 73.1474 11.1829L73.6747 11.3027C73.9782 11.3686 74.2458 11.4565 74.4775 11.5664C74.7112 11.6762 74.9069 11.807 75.0647 11.9588C75.2244 12.1106 75.3453 12.2853 75.4271 12.483C75.509 12.6808 75.551 12.9024 75.553 13.1481C75.551 13.5355 75.4531 13.868 75.2594 14.1456C75.0657 14.4232 74.7871 14.6359 74.4236 14.7837C74.0621 14.9315 73.6257 15.0054 73.1145 15.0054C72.6012 15.0054 72.1539 14.9285 71.7724 14.7747C71.391 14.6209 71.0944 14.3873 70.8827 14.0737C70.671 13.7602 70.5622 13.3638 70.5562 12.8845H71.9761C71.9881 13.0822 72.041 13.2469 72.1349 13.3787C72.2288 13.5106 72.3576 13.6104 72.5213 13.6783C72.6871 13.7462 72.8788 13.7802 73.0965 13.7802C73.2962 13.7802 73.466 13.7532 73.6058 13.6993C73.7476 13.6454 73.8564 13.5705 73.9323 13.4746C74.0082 13.3787 74.0471 13.2689 74.0491 13.1451C74.0471 13.0292 74.0112 12.9304 73.9413 12.8485C73.8714 12.7646 73.7635 12.6927 73.6178 12.6328C73.474 12.5709 73.2902 12.514 73.0665 12.4621L72.4255 12.3123C71.8942 12.1905 71.4758 11.9937 71.1703 11.7221C70.8647 11.4485 70.713 11.0791 70.7149 10.6137C70.713 10.2343 70.8148 9.90177 71.0205 9.61618C71.2262 9.3306 71.5108 9.10792 71.8743 8.94815C72.2377 8.78838 72.6521 8.7085 73.1175 8.7085C73.5928 8.7085 74.0052 8.78938 74.3547 8.95114C74.7062 9.11091 74.9788 9.33559 75.1725 9.62517C75.3662 9.91475 75.4651 10.2503 75.4691 10.6317H74.0491Z" fill="#5351F3" />
                  <path d="M77.6082 14.9275H76.0145L78.0845 8.79237H80.0586L82.1287 14.9275H80.535L79.094 10.3381H79.0461L77.6082 14.9275ZM77.3955 12.513H80.7267V13.6394H77.3955V12.513Z" fill="#5351F3" />
                  <path d="M86.0846 10.6317C86.0647 10.412 85.9758 10.2413 85.818 10.1195C85.6622 9.99563 85.4396 9.93372 85.15 9.93372C84.9583 9.93372 84.7985 9.95869 84.6707 10.0086C84.5429 10.0585 84.447 10.1274 84.3831 10.2153C84.3192 10.3012 84.2862 10.4 84.2842 10.5119C84.2802 10.6038 84.2982 10.6846 84.3382 10.7545C84.3801 10.8244 84.44 10.8863 84.5179 10.9403C84.5978 10.9922 84.6936 11.0381 84.8055 11.0781C84.9173 11.118 85.0431 11.153 85.1829 11.1829L85.7102 11.3027C86.0137 11.3686 86.2814 11.4565 86.513 11.5664C86.7467 11.6762 86.9424 11.807 87.1002 11.9588C87.2599 12.1106 87.3808 12.2853 87.4626 12.483C87.5445 12.6808 87.5865 12.9024 87.5885 13.1481C87.5865 13.5355 87.4886 13.868 87.2949 14.1456C87.1012 14.4232 86.8226 14.6359 86.4591 14.7837C86.0976 14.9315 85.6612 15.0054 85.15 15.0054C84.6367 15.0054 84.1894 14.9285 83.8079 14.7747C83.4265 14.6209 83.1299 14.3873 82.9182 14.0737C82.7065 13.7602 82.5977 13.3638 82.5917 12.8845H84.0116C84.0236 13.0822 84.0765 13.2469 84.1704 13.3787C84.2643 13.5106 84.3931 13.6104 84.5568 13.6783C84.7226 13.7462 84.9143 13.7802 85.132 13.7802C85.3317 13.7802 85.5015 13.7532 85.6413 13.6993C85.7831 13.6454 85.8919 13.5705 85.9678 13.4746C86.0437 13.3787 86.0826 13.2689 86.0846 13.1451C86.0826 13.0292 86.0467 12.9304 85.9768 12.8485C85.9069 12.7646 85.7991 12.6927 85.6533 12.6328C85.5095 12.5709 85.3257 12.514 85.1021 12.4621L84.461 12.3123C83.9298 12.1905 83.5114 11.9937 83.2058 11.7221C82.9002 11.4485 82.7485 11.0791 82.7505 10.6137C82.7485 10.2343 82.8503 9.90177 83.056 9.61618C83.2617 9.3306 83.5463 9.10792 83.9098 8.94815C84.2733 8.78838 84.6877 8.7085 85.153 8.7085C85.6283 8.7085 86.0407 8.78938 86.3902 8.95114C86.7417 9.11091 87.0143 9.33559 87.208 9.62517C87.4017 9.91475 87.5006 10.2503 87.5046 10.6317H86.0846Z" fill="#5351F3" />
                  <path d="M96.2778 11.8599C96.2778 12.535 96.148 13.1071 95.8884 13.5765C95.6288 14.0458 95.2773 14.4023 94.8339 14.6459C94.3925 14.8896 93.8973 15.0114 93.3481 15.0114C92.7968 15.0114 92.3006 14.8886 91.8592 14.6429C91.4178 14.3973 91.0674 14.0408 90.8077 13.5735C90.5501 13.1041 90.4213 12.533 90.4213 11.8599C90.4213 11.1849 90.5501 10.6127 90.8077 10.1434C91.0674 9.6741 91.4178 9.31762 91.8592 9.07397C92.3006 8.83032 92.7968 8.7085 93.3481 8.7085C93.8973 8.7085 94.3925 8.83032 94.8339 9.07397C95.2773 9.31762 95.6288 9.6741 95.8884 10.1434C96.148 10.6127 96.2778 11.1849 96.2778 11.8599ZM94.762 11.8599C94.762 11.4605 94.7051 11.123 94.5913 10.8474C94.4794 10.5718 94.3176 10.3631 94.106 10.2213C93.8963 10.0795 93.6436 10.0086 93.3481 10.0086C93.0545 10.0086 92.8018 10.0795 92.5901 10.2213C92.3785 10.3631 92.2157 10.5718 92.1019 10.8474C91.99 11.123 91.9341 11.4605 91.9341 11.8599C91.9341 12.2594 91.99 12.5969 92.1019 12.8725C92.2157 13.1481 92.3785 13.3568 92.5901 13.4986C92.8018 13.6404 93.0545 13.7113 93.3481 13.7113C93.6436 13.7113 93.8963 13.6404 94.106 13.4986C94.3176 13.3568 94.4794 13.1481 94.5913 12.8725C94.7051 12.5969 94.762 12.2594 94.762 11.8599Z" fill="#5351F3" />
                  <path d="M102.534 8.79237V14.9275H101.276L98.8341 11.3866H98.7951V14.9275H97.3123V8.79237H98.5884L101.003 12.3273H101.054V8.79237H102.534Z" fill="#5351F3" />
                  <path d="M61.6216 18.4504V17.2461H66.8071V18.4504H64.9468V23.3812H63.4849V18.4504H61.6216Z" fill="#5351F3" />
                  <path d="M69.1829 17.2461V23.3812H67.7V17.2461H69.1829Z" fill="#5351F3" />
                  <path d="M70.2825 17.2461H72.1188L73.6766 21.0446H73.7485L75.3062 17.2461H77.1426V23.3812H75.6986V19.6127H75.6477L74.1738 23.3423H73.2512L71.7773 19.5917H71.7264V23.3812H70.2825V17.2461Z" fill="#5351F3" />
                  <path d="M78.2362 23.3812V17.2461H82.514V18.4504H79.719V19.7085H82.2953V20.9158H79.719V22.177H82.514V23.3812H78.2362Z" fill="#5351F3" />
                </g>
                <defs>
                  <clipPath id="am_clip0_5059_112">
                    <rect fill="white" height="29" transform="translate(0.313477 0.310547)" width="63" />
                  </clipPath>
                </defs>
              </svg>
            </a>
          </div>
          <div className="atl-nav-right">
            <span className="atl-on-time">
              <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <span>
                On Time
                <br />
                Guaranteed
              </span>
            </span>
            <a
              href="#login"
              onClick={(e) => e.preventDefault()}
              className="atl-user-icon"
              title="Login"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </a>
          </div>
        </div>
      </nav>

      {view === "home" ? (
        <>
          {/* ===== HERO ===== */}
          <section className="atl-hero">
            <div className="atl-hero-inner">
              <div>
                <div className="atl-breadcrumb">
                  <a href="#home" onClick={resetHome}>
                    Home
                  </a>{" "}
                  &gt;{" "}
                  <a href="#tools" onClick={(e) => e.preventDefault()}>
                    Tools
                  </a>{" "}
                  &gt;{" "}
                  <span style={{ color: "#6b7280" }}>
                    Track Armenia Visa Status Online
                  </span>
                </div>
                <div className="atl-flag">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/armenia/AM.png"
                    alt="Track Armenia Visa Status Checker"
                    width={40}
                    height={40}
                  />
                </div>
                <h1 className="atl-hero-title">
                  Track Armenia Visa
                  <br />
                  Status Online
                </h1>
                <p className="atl-hero-desc">
                  <strong>Our 2 minute process</strong> allows you to fill in
                  the fields and check your visa&apos;s status
                </p>
              </div>
              <div>
                <div className="atl-status-card">
                  <div className="atl-stepper">
                    <div className="atl-step">
                      <div className="atl-step-circle active">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#fff"
                          strokeWidth="2.5"
                        >
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </div>
                      <span className="atl-step-label active-label">Details</span>
                    </div>
                    <div className="atl-step-line" />
                    <div className="atl-step">
                      <div className="atl-step-circle inactive">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#9ca3af"
                          strokeWidth="2.5"
                        >
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </div>
                      <span className="atl-step-label">Status</span>
                    </div>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="atl-field-label">
                      APPLICATION ID <span className="req">*</span>
                    </div>
                    <input
                      type="text"
                      className="atl-status-input"
                      name="keyword"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="Enter Application Id"
                      required
                      autoComplete="off"
                    />
                    <button type="submit" className="atl-status-btn">
                      Check Status <span className="arrow">&rarr;</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* ===== COMMUNITY ===== */}
          <section className="atl-community" id="communities">
            <div className="atl-comm-inner">
              <h2 className="atl-comm-title">
                Visa on the way?
                <br />
                <strong>
                  Connect with travelers
                  <br />
                  going to Armenia
                </strong>
              </h2>
              <div className="atl-comm-grid">
                <div className="atl-comm-features">
                  <div className="atl-comm-features-row">
                    <div className="atl-comm-feature">
                      <h4>
                        Travel Tips <span className="emoji">✈</span>
                      </h4>
                      <div className="atl-comm-feature-line" />
                      <p>
                        Learn where to go and what to do from people who
                        recently traveled to Armenia
                      </p>
                    </div>
                    <div className="atl-comm-feature">
                      <h4>
                        Get Itineraries <span className="emoji">📖</span>
                      </h4>
                      <div className="atl-comm-feature-line" />
                      <p>
                        Get a day-to-day plan of everything to cover from
                        experienced travelers!
                      </p>
                    </div>
                    <div className="atl-comm-feature-single">
                      <h4>
                        Plan Meet-ups <span className="emoji">👥</span>
                      </h4>
                      <div className="atl-comm-feature-line" />
                      <p>
                        Connect with like-minded people and plan to explore
                        &amp; dine together!
                      </p>
                    </div>
                  </div>
                  <div>
                    <a
                      href="#communities"
                      onClick={(e) => e.preventDefault()}
                      className="atl-btn-explore"
                    >
                      Explore communities
                    </a>
                  </div>
                </div>
                <div className="atl-comm-phone">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/armenia/app-view.png"
                    alt="App"
                    className="atl-phone-img"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ===== FAQ ===== */}
          <section className="atl-faq" id="faq">
            <div className="atl-faq-inner">
              <h2 className="atl-faq-title">Frequently asked questions</h2>

              <p className="atl-faq-intro">
                Have you recently applied for an Armenia visa and are wondering
                about the visa application status? Well, then, no need to wait
                anxiously; with our{" "}
                <strong>Atlys Armenia visa status tracking tool</strong>,
                getting a visa update is now quick and easy, right at your
                fingertips!
              </p>

              <div className="atl-tip-box">
                <span className="atl-tip-icon">💡</span>
                <span>
                  Whether you reside in the East or West or have applied through
                  the government website, you can check Armenia visa status
                  online using Atlys, any time of the day!
                </span>
              </div>

              <div className="atl-faq-section">
                <h3 className="atl-faq-heading">
                  How to check Armenia visa status online?
                </h3>
                <div className="atl-faq-underline" />
                <p className="atl-faq-text">
                  Steps to track Armenia visa status online:
                </p>
                <ul className="atl-faq-steps">
                  <li>
                    <strong>Step 1:</strong> Enter your application ID
                    (number).
                  </li>
                  <li>
                    <strong>Step 2:</strong> Click &apos;Check Status,&apos; and
                    you will see one of the following results displayed on the
                    screen.
                  </li>
                </ul>
                <div className="atl-faq-status">
                  <p>
                    <strong>Approved:</strong> Your Armenia e-visa is approved.
                  </p>
                  <p>
                    <strong>In process:</strong> Your e-visa application is
                    still being processed.
                  </p>
                  <p>
                    <strong>Rejected:</strong> Your Armenia visa application has
                    been rejected by the authorities.
                  </p>
                  <p>
                    <strong>Unknown:</strong> The application ID you have
                    entered is incorrect or invalid.
                  </p>
                </div>
              </div>

              <div className="atl-faq-section">
                <h3 className="atl-faq-heading">
                  How to check the Armenia visa status using passport number?
                </h3>
                <div className="atl-faq-underline" />
                <p className="atl-faq-text">
                  Armenia visa status check{" "}
                  <strong>using passport number</strong> is{" "}
                  <strong>not applicable</strong>. You can track the visa status
                  using application ID.
                </p>
              </div>

              <div className="atl-faq-section">
                <h3 className="atl-faq-heading">
                  Why use the Atlys Armenia visa status tracking tool?
                </h3>
                <div className="atl-faq-underline" />
                <ul className="atl-faq-steps">
                  <li>
                    Atlys works with the Armenian immigration authorities to
                    provide 100% accurate, real-time updates.
                  </li>
                  <li>
                    The tool lets you track your Armenia e-visa application
                    status anytime, anywhere, using your smartphone or laptop.
                  </li>
                  <li>
                    The tool allows you to do Armenia visa status check using
                    only the application ID– no additional information required.
                  </li>
                  <li>
                    The use of advanced technology ensures data protection and
                    prevents unauthorised access.
                  </li>
                </ul>
              </div>

              <div className="atl-faq-section">
                <h3 className="atl-faq-heading">
                  How will I receive my Armenia visa once it is approved?
                </h3>
                <div className="atl-faq-underline" />
                <p className="atl-faq-text">
                  Upon approval of your Armenia visa application, you will
                  receive a confirmation email with your e-visa attached.
                </p>
                <p className="atl-faq-text">
                  The Armenia e-visa will be in PDF format and include details
                  such as your name, passport number, visa validity dates, and a
                  unique visa number. You are advised to download and save this
                  PDF and take a printout to present it upon entry to Armenia.
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/armenia/evisa-example.png"
                  alt="Armenia e-visa example"
                />
              </div>

              <div className="atl-faq-section">
                <h3 className="atl-faq-heading">
                  How can I verify my Armenia e-visa upon receiving it?
                </h3>
                <div className="atl-faq-underline" />
                <p className="atl-faq-text">
                  Upon receiving your Armenia e-visa, you must verify it to
                  ensure all details are correct and confirm its authenticity to
                  avoid any issues upon arrival.
                </p>
                <p className="atl-faq-text">
                  Here is how you can verify an Armenia e-visa online:
                </p>
                <ul className="atl-faq-steps">
                  <li>Visit the official Armenia e-visa issuance website.</li>
                  <li>
                    Click on &apos;<strong>CHECK APPLICATION STATUS</strong>
                    .&apos;
                  </li>
                  <li>Enter your application ID and Captcha.</li>
                  <li>Click &apos;CHECK VISA STATUS.&apos;</li>
                </ul>
                <p className="atl-faq-text">
                  <strong>Result:</strong> You will see the issued e-visa with
                  all the important information. If everything matches
                  correctly, you have a valid visa. If not, you must immediately
                  contact the visa channel&apos;s e-visa support team through
                  which you applied.
                </p>
              </div>

              {/* Accordion FAQs */}
              {ACCORDION_ITEMS.map((item, idx) => {
                const isOpen = openAcc.includes(idx);
                return (
                  <div
                    className={`atl-acc${isOpen ? " open" : ""}`}
                    key={item.q}
                  >
                    <button
                      type="button"
                      className="atl-acc-q"
                      onClick={() => toggleAcc(idx)}
                      aria-expanded={isOpen}
                    >
                      <h3>{item.q}</h3>
                      <span className="atl-acc-toggle">&#8964;</span>
                    </button>
                    <div className="atl-acc-body">{item.body}</div>
                  </div>
                );
              })}

              <div className="atl-tip-box" style={{ marginTop: 32 }}>
                <span className="atl-tip-icon">💡</span>
                <span>
                  Worried about another visa rejection?{" "}
                  <a
                    href="#apply"
                    onClick={(e) => e.preventDefault()}
                    style={{ color: "#2563eb", fontWeight: 600 }}
                  >
                    Apply with Atlys
                  </a>
                  , and let our experts ensure that nothing stops you from
                  getting an Armenia e-visa this time!
                </span>
              </div>
            </div>
          </section>

          {/* ===== REVIEW / HISTORY ===== */}
          <section className="atl-review">
            <div className="atl-review-inner">
              <h3 className="atl-review-title">How we reviewed this tool:</h3>
              <div className="atl-history-tab">📖 History</div>
              <p className="atl-history-desc">
                Our experts continually monitor the official sources for any
                changes, and we update our articles when new information becomes
                available.
              </p>
              <div className="atl-timeline">
                <div className="atl-timeline-item">
                  <div className="atl-timeline-dot" />
                  <div className="atl-timeline-badge">● Current Version</div>
                  <div className="atl-timeline-date">16 Feb 2025</div>
                  <div className="atl-timeline-meta">
                    <strong>Written By:</strong>
                    <br />
                    Divya Meena
                  </div>
                  <div className="atl-timeline-meta" style={{ marginTop: 4 }}>
                    <strong>Edited By:</strong>
                    <br />
                    Arun Kumar Gundu
                  </div>
                </div>
                <div className="atl-timeline-item">
                  <div className="atl-timeline-dot" />
                  <div className="atl-timeline-date">10 Nov 2024</div>
                  <div className="atl-timeline-meta">
                    <strong>Written By:</strong>
                    <br />
                    Divya Meena
                  </div>
                  <div className="atl-timeline-meta" style={{ marginTop: 4 }}>
                    <strong>Edited By:</strong>
                    <br />
                    Arun Kumar Gundu
                  </div>
                </div>
              </div>
              <a
                href="#history"
                onClick={(e) => e.preventDefault()}
                className="atl-view-history"
              >
                View full history +
              </a>
            </div>
          </section>
        </>
      ) : (
        <div className="am-wrap">
          {loading ? (
            <div
              className="am-search-section"
              style={{ textAlign: "center", fontWeight: 600 }}
            >
              Checking Armenia visa status...
            </div>
          ) : !record ? (
            /* SEARCH / NOT FOUND FORM (matches check-status.php) */
            <div className="am-search-section">
              <h1>Check Your Status</h1>
              <p>Enter your PNR number to check your visa status</p>

              {errorMessage && <div className="am-error">{errorMessage}</div>}

              <form onSubmit={handleSubmit}>
                <div className="am-form-group">
                  <label htmlFor="am-keyword">
                    Application ID / Passport Number
                  </label>
                  <input
                    type="text"
                    id="am-keyword"
                    name="keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Enter Application ID or Passport Number"
                    required
                    autoComplete="off"
                  />
                </div>
                <button type="submit" className="am-form-submit">
                  Check Status
                </button>
              </form>

              <div className="am-info-box">
                <strong>What do you need?</strong>
                <br />• Your Application ID
                <br />• OR your Passport Number
              </div>
            </div>
          ) : (
            <>
              {/* SCREEN ACTION BUTTONS */}
              <div className="am-screen-actions">
                <a
                  className="am-act-btn am-act-back"
                  href="#home"
                  onClick={resetHome}
                  title="Back"
                >
                  ←
                </a>
                <button
                  type="button"
                  className="am-act-btn am-act-print"
                  onClick={() => window.print()}
                  title="Print / Save PDF"
                >
                  🖨️
                </button>
              </div>

              {/* PAGE 1: E-VISA OVERLAY */}
              <div className="am-page-scroll">
                <section className="am-page">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    style={{ width: "100%", display: "block" }}
                    src="/images/armenia/armenia-bg.jpg"
                    alt="Armenia E-Visa"
                  />

                  <div
                    className="am-overlay"
                    style={{ top: "14%", left: "26.5%", color: "#ca0000" }}
                  >
                    {ticketNumber}
                  </div>

                  {applicationId && (
                    <div
                      className="am-overlay"
                      style={{
                        top: "17.2%",
                        left: "5.3%",
                        fontSize: 15,
                        fontWeight: 400,
                        lineHeight: 1.35,
                        zIndex: 10,
                      }}
                    >
                      <div>
                        Application ID:{" "}
                        <span style={{ fontWeight: 700 }}>{applicationId}</span>
                      </div>
                      <div
                        style={{
                          fontSize: "11.5px",
                          color: "#111",
                          marginTop: 2,
                        }}
                      >
                        To verify this E-VISA visit to [
                        evisa.mfa.am/check-status ]
                      </div>
                    </div>
                  )}

                  <div
                    className="am-overlay"
                    style={{ top: "22.2%", left: "23%" }}
                  >
                    {passportNumber}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "26%", left: "23%" }}
                  >
                    {firstName}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "30.7%", left: "23%" }}
                  >
                    {surname}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "35.2%", left: "23%" }}
                  >
                    {visaType}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "39%", left: "23%" }}
                  >
                    {entryType}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "43%", left: "23%" }}
                  >
                    {citizenship}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "46.7%", left: "23%" }}
                  >
                    {submittedOn}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "51.1%", left: "23%" }}
                  >
                    {visaValidFrom}
                  </div>

                  <div
                    className="am-overlay"
                    style={{ top: "39.8%", left: "71%" }}
                  >
                    {durationOfStay}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "43.35%", left: "69%", fontSize: 16 }}
                  >
                    {visaIssuedBy}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "47.38%", left: "67.4%", fontSize: 16 }}
                  >
                    {visaIssuedOn}
                  </div>
                  <div
                    className="am-overlay"
                    style={{ top: "51.38%", left: "67.4%", fontSize: 16 }}
                  >
                    {untilDate}
                  </div>

                  {applicantImageUrl && (
                    <div
                      style={{
                        position: "absolute",
                        top: "23.32%",
                        left: "52.3%",
                        width: 135,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={applicantImageUrl}
                        alt="Applicant Image"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  )}
                </section>
              </div>

              <div className="am-page-bottom-link">
                <a href="#home" onClick={resetHome}>
                  ← Back to Check Status
                </a>
              </div>
            </>
          )}
        </div>
      )}

      {/* ===== FOOTER ===== */}
      <footer className="atl-footer">
        <div className="atl-footer-inner">
          <div className="atl-footer-grid">
            <div className="atl-footer-col">
              <h5>Company</h5>
              <a href="#careers" onClick={(e) => e.preventDefault()}>Careers</a>
              <a href="#newsroom" onClick={(e) => e.preventDefault()}>Newsroom</a>
              <a href="#contact" onClick={(e) => e.preventDefault()}>Contact</a>
              <a href="#engineering" onClick={(e) => e.preventDefault()}>Engineering</a>
              <a href="#security" onClick={(e) => e.preventDefault()}>Security</a>
              <a href="#transparency" onClick={(e) => e.preventDefault()}>Transparency</a>
              <a href="#refunds" onClick={(e) => e.preventDefault()}>Refunds Policy</a>
              <a href="#audit" onClick={(e) => e.preventDefault()}>Fee Change Audit</a>
              <a href="#status" onClick={(e) => e.preventDefault()}>Status</a>
            </div>
            <div className="atl-footer-col">
              <h5>Products</h5>
              <a href="#mock" onClick={(e) => e.preventDefault()}>U.S. Mock Interview</a>
              <a href="#race" onClick={(e) => e.preventDefault()}>Race Pass</a>
              <a href="#requirements" onClick={(e) => e.preventDefault()}>Visa Requirements</a>
              <a href="#schengen" onClick={(e) => e.preventDefault()}>Schengen Appointment Checker</a>
              <a href="#photo" onClick={(e) => e.preventDefault()}>Visa Photo Creator</a>
              <a href="#itinerary" onClick={(e) => e.preventDefault()}>Itinerary Planner</a>
            </div>
            <div className="atl-footer-col atl-footer-offices">
              <h5>Offices</h5>
              <div className="office-item">
                <span className="office-icon"><OfficePinIcon /></span>
                <span>301 Mission, San Francisco, CA, 94105</span>
              </div>
              <div className="office-item">
                <span className="office-icon"><OfficePinIcon /></span>
                <span>447 Broadway STE 851, New York, NY, 10013</span>
              </div>
              <div className="office-item">
                <span className="office-icon"><OfficePinIcon /></span>
                <span>M16 – Al Makateb Building, Al Quoz 3, Sheikh Zayed Rd, Dubai</span>
              </div>
              <div className="office-item">
                <span className="office-icon"><OfficePinIcon /></span>
                <span>Suite 203, Second floor, Davina house 137-149 Goswell road London EC1V 7ET</span>
              </div>
            </div>
          </div>
          <div className="atl-footer-badges">
            <span className="atl-badge-placeholder">
              <span className="badge-icon">🍎</span> App Store
            </span>
            <span className="atl-badge-placeholder">
              <span className="badge-icon">▶</span> Google Play
            </span>
          </div>
          <div className="atl-footer-bottom">
            <span>&copy; Atlys, All rights reserved</span>
            <span>•</span>
            <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy</a>
            <span>•</span>
            <a href="#terms" onClick={(e) => e.preventDefault()}>Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function ArmeniaVerify({
  categorySlug = "armenia",
}: {
  categorySlug?: string;
}) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 32, textAlign: "center" }}>Loading...</div>
      }
    >
      <ArmeniaVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
