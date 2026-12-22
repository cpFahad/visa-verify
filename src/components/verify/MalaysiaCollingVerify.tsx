"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import JsBarcode from "jsbarcode";
import { hasValue } from "@/lib/field-utils";

interface McWorker {
  name?: string;
  position?: string;
  nationality?: string;
  document?: string;
}

interface VerifyRecord {
  _id: string;
  visaNumber?: string;
  refNumber?: string;
  fullName?: string;
  issueDate?: string;
  status?: string;
  extraData?: Record<string, unknown>;
}

function getExtraStr(rec: VerifyRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return "";
}

function getWorkers(rec: VerifyRecord): McWorker[] {
  const raw = rec.extraData?.workers;
  return Array.isArray(raw) ? (raw as McWorker[]) : [];
}

function MalaysiaCollingVerifyInner({
  categorySlug = "malaysia-colling",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const barcodeRef1 = useRef<SVGSVGElement | null>(null);
  const barcodeRef2 = useRef<SVGSVGElement | null>(null);

  const [docNo, setDocNo] = useState("");
  const [appNo, setAppNo] = useState("");
  const [countryIssue, setCountryIssue] = useState("BANGLADESH");
  const [docDueDate, setDocDueDate] = useState("");
  const [appDate, setAppDate] = useState("");
  const [clockText, setClockText] = useState("");
  const [headerDateText, setHeaderDateText] = useState("");

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  useEffect(() => {
    function tick() {
      const now = new Date();
      setClockText(
        `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      );
      setHeaderDateText(
        now.toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setSearched(true);
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      }
    } catch {
      // Keep record null so the inquiry portal shows no record found
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const qApp = (searchParams.get("app_no") || "").trim();
    const qDoc = (searchParams.get("doc_no") || "").trim();
    if (id) {
      void runSearch({ id });
    } else if (qApp || qDoc) {
      if (qApp) setAppNo(qApp);
      if (qDoc) setDocNo(qDoc);
      void runSearch({ q: qApp || qDoc });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const referenceNumber = record
    ? record.visaNumber ||
      getExtraStr(record, "referenceNumber") ||
      record.refNumber ||
      ""
    : "";

  useEffect(() => {
    if (!record || !hasValue(referenceNumber)) return;
    [barcodeRef1.current, barcodeRef2.current].forEach((svg) => {
      if (!svg) return;
      try {
        JsBarcode(svg, referenceNumber, {
          format: "CODE128",
          displayValue: false,
          height: 38,
          width: 1.4,
          margin: 0,
          lineColor: "#000000",
        });
      } catch {
        // ignore invalid chars
      }
    });
  }, [record, referenceNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = appNo.trim() || docNo.trim();
    if (!q) return;
    void runSearch({ q });
  };

  const letterDate = record
    ? getExtraStr(record, "letterDate") || record.issueDate || ""
    : "";
  const companyName = record
    ? record.fullName || getExtraStr(record, "companyName")
    : "";
  const companyRegNumber = record ? getExtraStr(record, "companyRegNumber") : "";
  const companyAddressLine1 = record
    ? getExtraStr(record, "companyAddressLine1")
    : "";
  const companyAddressLine2 = record
    ? getExtraStr(record, "companyAddressLine2")
    : "";
  const basicApprovalRef = record ? getExtraStr(record, "basicApprovalRef") : "";
  const licenseVDRRef = record ? getExtraStr(record, "licenseVDRRef") : "";
  const quotaApprovalDate = record
    ? getExtraStr(record, "quotaApprovalDate")
    : "";
  const workers = record ? getWorkers(record) : [];
  const totalWorkers = record
    ? getExtraStr(record, "totalWorkers") ||
      (workers.length > 0 ? String(workers.length) : "")
    : "";
  const workerNationality = record
    ? getExtraStr(record, "workerNationality")
    : "";
  const defaultPosition = record ? getExtraStr(record, "defaultPosition") : "";
  const validityStartDate = record
    ? getExtraStr(record, "validityStartDate")
    : "";
  const validityEndDate = record ? getExtraStr(record, "validityEndDate") : "";

  const companyFullName =
    hasValue(companyName) && hasValue(companyRegNumber)
      ? `${companyName} (${companyRegNumber})`
      : companyName || companyRegNumber;

  const selfUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/cip/validate?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = selfUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=90x90&margin=2&data=${encodeURIComponent(
        selfUrl
      )}`
    : "";

  const p1InfoRows: Array<[string, string]> = (
    [
      ["Nama Syarikat", companyFullName],
      ["No. Rujukan Surat Kelulusan Secara Dasar", basicApprovalRef],
      ["No. Rujukan Lesen", licenseVDRRef],
    ] as Array<[string, string]>
  ).filter(([, val]) => hasValue(val));

  return (
    <div className="mc-root">
      <style>{`
        .mc-root * { box-sizing: border-box; }
        .mc-root { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 13px; line-height: 1.45; min-height: 100vh; background: #c8c8c8; }

        /* ═══ SCREEN TOOLBAR ═══ */
        .mc-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; padding: 12px 16px; background: #fff; border-bottom: 1px solid #ccc; position: sticky; top: 0; z-index: 200; }
        .mc-act-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 20px; border-radius: 5px; font-weight: 700; font-size: 13px; cursor: pointer; border: none; color: #fff; }
        .mc-act-print { background: #0d6efd; }
        .mc-act-back { background: #334155; }

        /* ═══ A4 PAGES ═══ */
        .mc-scroll { width: 100%; overflow-x: auto; padding-bottom: 16px; }
        .mc-page { width: 794px; min-height: 1100px; margin: 16px auto; background: #fff; box-shadow: 0 2px 16px rgba(0,0,0,.22); position: relative; overflow: hidden; }
        .mc-pi { padding: 36px 48px 40px; }

        .mc-p1-hdr { display: flex; align-items: center; justify-content: center; gap: 18px; padding-bottom: 10px; }
        .mc-p1-hdr-center { text-align: center; flex: 1; }
        .mc-p1-org { font-size: 15px; font-weight: 900; color: #2f5496; letter-spacing: .5px; }
        .mc-p1-org-sub { font-size: 13px; font-weight: 700; color: #000; }
        .mc-p1-addr { font-size: 13px; color: #000; line-height: 1.6; margin-top: 3px; }
        .mc-border { width: 100%; height: 2px; background: #000; margin-top: 4px; }
        .mc-p1-ref-row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px; }
        .mc-p1-recipient { font-size: 14px; line-height: 1.3; }
        .mc-p1-salute { margin: 6px 0 10px; }
        .mc-p1-subject { text-align: center; color: #000; font-weight: 900; margin-top: 10px; text-transform: uppercase; }
        .mc-p1-intro { margin: 10px 0; text-align: justify; }
        .mc-p1-body { text-align: justify; margin-bottom: 10px; }
        .mc-p1-info { margin: 10px 0 10px 30px; line-height: 1.9; }
        .mc-p1-info-row { display: flex; gap: 0; }
        .mc-p1-info-label { min-width: 240px; font-weight: 700; }
        .mc-p1-sekian { margin: 14px 0 6px; }
        .mc-p1-motto { text-align: center; font-size: 14px; font-weight: 700; margin: 16px 0 4px; }
        .mc-p1-motto-2 { text-align: center; font-size: 11px; font-weight: 700; }
        .mc-p1-motto-en { text-align: center; font-style: italic; font-weight: bold; margin-bottom: 18px; }
        .mc-p1-sig-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 10px; }
        .mc-p1-sig-block { line-height: 1.8; }
        .mc-p1-sig-block strong { font-size: 11px; }
        .mc-p1-sig-note { font-style: italic; color: #333; margin-top: 4px; }
        .mc-p1-qr-wrap { text-align: center; }
        .mc-p1-qr-wrap img { width: 90px; height: 90px; display: block; margin: 0 auto; }
        .mc-p1-qr-label { font-size: 10px; font-weight: 700; color: #636262; margin-top: 2px; letter-spacing: .5px; }

        .mc-p2-hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 8px; }
        .mc-p2-hdr-left { display: flex; align-items: flex-start; gap: 12px; }
        .mc-p2-org { font-size: 13px; font-weight: 900; color: #000; }
        .mc-p2-org-sub { font-weight: 700; color: #000; }
        .mc-p2-org-addr { color: #111; line-height: 1.6; margin-top: 3px; }
        .mc-p2-hdr-right { display: flex; gap: 14px; align-items: flex-start; }
        .mc-p2-hdr-right p { margin: 0; }
        .mc-p2-contact { font-size: 11px; color: #111; line-height: 1.7; }
        .mc-font2 { color: #5c5c62; font-family: "Merriweather", Georgia, serif; }
        .mc-font2 strong { color: #000; }
        .mc-p23-ref-block { text-align: right; margin: 8px 0 8px 20px; }
        .mc-p23-ref-num { letter-spacing: .5px; font-weight: 700; }
        .mc-p23-ref-date { margin-top: 2px; }
        .mc-p23-barcode { margin-top: 4px; display: inline-flex; flex-direction: column; align-items: center; }
        .mc-p23-barcode-label { font-size: 8px; letter-spacing: .5px; font-weight: 700; text-align: center; margin-top: 2px; }
        .mc-p2-recipient { line-height: 1.7; color: #000; margin-bottom: 12px; }
        .mc-p2-salute { margin-bottom: 8px; }
        .mc-p2-subject { font-weight: 700; text-decoration: underline; margin-bottom: 10px; color: #000; }
        .mc-p2-body { text-align: justify; margin-bottom: 8px; }
        .mc-p2-conditions { margin: 6px 0 8px 24px; list-style: none; padding: 0; }
        .mc-p2-conditions li { text-align: justify; margin-bottom: 5px; line-height: 1.5; }
        .mc-p2-pagenum { text-align: right; margin-top: 16px; }
        .mc-p3-top-ref { display: flex; justify-content: flex-end; margin-bottom: 16px; }
        .mc-wk-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .mc-wk-table th { border: 1px solid #555; padding: 5px 7px; font-weight: 700; text-align: left; color: #000; }
        .mc-wk-table td { border: 1px solid #555; padding: 5px 7px; }
        .mc-wk-table td:first-child { text-align: center; width: 34px; }
        .mc-p3-sig-block { line-height: 1.8; margin-top: 30px; }
        .mc-p3-sk { margin-top: 12px; }
        .mc-p3-sk-row { display: flex; gap: 20px; margin-top: 8px; }
        .mc-p3-sk-col { flex: 1; line-height: 1.6; }
        .mc-p3-sk-num { font-weight: 700; margin-right: 4px; }
        .mc-p3-footer-row { display: flex; justify-content: space-between; margin-top: 14px; }
        .mc-p3-note { margin-top: 10px; display: block; }
        .mc-p3-pagenum { text-align: right; margin-top: 10px; }

        /* ═══ myIMMs INQUIRY PORTAL ═══ */
        .imm-body { font-family: Arial, Helvetica, sans-serif; background: #1b3a52; margin: 0; padding: 0; min-height: 100vh; }
        .imm-header { background: #d8d8d8; }
        .imm-header-top { display: flex; align-items: center; justify-content: space-between; background: #e2e2e2; position: relative; min-height: 100px; flex-wrap: wrap; }
        .imm-header-left { display: flex; align-items: center; width: 100%; max-width: 680px; height: 100px; background: url("/images/malaysia-colling/en_Animated96.gif") no-repeat left center / contain; position: relative; }
        .imm-clock-box { font-size: 13px; font-weight: 700; color: #333; padding: 4px 10px; text-align: right; margin-left: auto; }
        .imm-header-date { font-size: 12px; color: #333; text-align: right; padding: 2px 12px 4px; background: #e2e2e2; }
        .imm-visitor-bar { background: #d0d0d0; border-top: 1px solid #aaa; padding: 3px 12px; font-size: 11px; color: #333; display: flex; align-items: center; gap: 5px; }
        .imm-layout { display: flex; min-height: calc(100vh - 130px); }
        .imm-sidebar { width: 200px; min-width: 200px; background: #1b3a52; color: #fff; font-size: 12px; }
        .imm-sidebar-section { padding: 8px 10px 2px; }
        .imm-sidebar-title { font-weight: 700; font-size: 12px; color: #fff; border-bottom: 1px solid #4a6a80; padding-bottom: 5px; text-transform: uppercase; }
        .imm-sidebar-link { display: flex; align-items: flex-start; gap: 6px; padding: 7px 10px; color: #fff; text-decoration: none; font-size: 12px; border-bottom: 1px solid #2d5068; }
        .imm-sidebar-link:hover { background: #254d68; }
        .imm-sidebar-link.active { color: #ffd700; font-weight: 700; }
        .imm-sidebar-bullet { color: #ffd700; font-weight: 700; margin-top: 1px; }
        .imm-content { flex: 1; background: #1b3a52; min-width: 0; }
        .imm-no-record { background: #f4a0a0; color: #c00; font-weight: 700; font-size: 13px; text-align: center; padding: 5px 10px; border-bottom: 1px solid #d07070; }
        .imm-form-header { background: linear-gradient(to bottom, #3a7bbd, #1a5a9a); color: #fff; font-weight: 700; font-size: 13px; padding: 6px 12px; }
        .imm-form-body { background: #eff3f7; border: 1px solid #b0c4d8; padding: 12px 14px; }
        .imm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; }
        .imm-form-row { display: flex; align-items: center; gap: 6px; padding: 3px 0; }
        .imm-form-label { min-width: 130px; font-size: 12px; color: #333; }
        .imm-form-label .req { color: #c00; font-weight: 700; }
        .imm-form-input, .imm-form-select { border: 1px solid #aaa; padding: 3px 5px; font-size: 12px; width: 192px; max-width: 100%; background: #fff; color: #000; }
        .imm-form-select.disabled { background: #e8e8e8; color: #666; }
        .imm-form-buttons { margin-top: 10px; display: flex; gap: 8px; }
        .imm-btn { padding: 4px 18px; font-size: 12px; font-weight: 700; border: 2px outset #aaa; background: #ddd; cursor: pointer; color: #000; }
        .imm-btn:hover { background: #c8c8c8; }
        .imm-tbl-scroll { overflow-x: auto; margin-top: 8px; }
        .imm-result-table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: 11px; background: #fff; }
        .imm-result-table thead tr { background: #a8c8e8; }
        .imm-result-table thead th { padding: 5px 6px; border: 1px solid #88a8c8; font-weight: 700; color: #1a3a6b; text-align: center; font-size: 11px; }
        .imm-result-table tbody td { padding: 14px 6px; border: 1px solid #88a8c8; color: #666; text-align: center; }

        @media (max-width: 720px) {
          .imm-layout { flex-direction: column; }
          .imm-sidebar { width: 100%; min-width: 0; }
          .imm-form-grid { grid-template-columns: 1fr; }
          .imm-form-row { flex-direction: column; align-items: flex-start; gap: 3px; }
          .imm-form-input, .imm-form-select { width: 100%; }
        }

        @media print {
          .mc-root { background: #fff !important; }
          .mc-actions { display: none !important; }
          .mc-scroll { overflow: visible !important; padding: 0 !important; }
          .mc-page { margin: 0 !important; box-shadow: none !important; width: 100% !important; min-height: 297mm !important; page-break-after: always; break-after: page; }
          .mc-page:last-of-type { page-break-after: auto; break-after: auto; }
        }
        @page { size: A4; margin: 0; }
      `}</style>

      {!record ? (
        <div className="imm-body">
          <div className="imm-header">
            <div className="imm-header-top">
              <div className="imm-header-left" />
              <div className="imm-clock-box">{clockText}</div>
            </div>
            <div className="imm-header-date">{headerDateText}</div>
            <div className="imm-visitor-bar">
              <span>&#128100;</span> You logged in as <strong>VISITOR</strong>
            </div>
          </div>

          <div className="imm-layout">
            <aside className="imm-sidebar">
              <div className="imm-sidebar-section">
                <div className="imm-sidebar-title">
                  VISA AND PASS
                  <br />
                  ADVANCED
                </div>
              </div>
              <a href="#inquiry" className="imm-sidebar-link" onClick={(e) => e.preventDefault()}>
                <span className="imm-sidebar-bullet">&bull;</span> PASS APPLICATION
              </a>
              <a href="#inquiry" className="imm-sidebar-link active" onClick={(e) => e.preventDefault()}>
                <span className="imm-sidebar-bullet">&bull;</span> APPLICATION STATUS INQUIRY
              </a>
            </aside>

            <main className="imm-content" id="inquiry">
              {searched && !loading && (
                <div className="imm-no-record">NO RECORD FOUND.</div>
              )}

              <div className="imm-form-header">
                INQUIRY FOR RENEWAL VISA AND PASS STATUS
              </div>

              <div className="imm-form-body">
                <form onSubmit={handleSearch}>
                  <div className="imm-form-grid">
                    <div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-doc-no">
                          <span className="req">*</span> Document No
                        </label>
                        <input
                          id="mc-doc-no"
                          type="text"
                          className="imm-form-input"
                          value={docNo}
                          onChange={(e) => setDocNo(e.target.value)}
                        />
                      </div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-country">
                          <span className="req">*</span> Country Issue
                        </label>
                        <select
                          id="mc-country"
                          className="imm-form-select"
                          value={countryIssue}
                          onChange={(e) => setCountryIssue(e.target.value)}
                        >
                          <option>BANGLADESH</option>
                          <option>INDONESIA</option>
                          <option>MYANMAR</option>
                          <option>NEPAL</option>
                          <option>INDIA</option>
                          <option>PHILIPPINES</option>
                          <option>VIETNAM</option>
                          <option>CAMBODIA</option>
                        </select>
                      </div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-due-date">
                          Document Due Date
                        </label>
                        <input
                          id="mc-due-date"
                          type="text"
                          className="imm-form-input"
                          placeholder="DD/MM/YYYY"
                          value={docDueDate}
                          onChange={(e) => setDocDueDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-app-no">
                          <span className="req">*</span> Application No
                        </label>
                        <input
                          id="mc-app-no"
                          type="text"
                          className="imm-form-input"
                          value={appNo}
                          onChange={(e) => setAppNo(e.target.value)}
                        />
                      </div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-tx-type">
                          Transaction Type
                        </label>
                        <select
                          id="mc-tx-type"
                          className="imm-form-select disabled"
                          disabled
                          defaultValue="LANJUTAN"
                        >
                          <option>LANJUTAN</option>
                        </select>
                      </div>
                      <div className="imm-form-row">
                        <label className="imm-form-label" htmlFor="mc-app-date">
                          Application Date
                        </label>
                        <input
                          id="mc-app-date"
                          type="text"
                          className="imm-form-input"
                          placeholder="DD/MM/YYYY"
                          value={appDate}
                          onChange={(e) => setAppDate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="imm-form-buttons">
                    <button type="submit" className="imm-btn" disabled={loading}>
                      {loading ? "SEARCHING..." : "SEARCH"}
                    </button>
                    <button
                      type="button"
                      className="imm-btn"
                      onClick={() => {
                        setDocNo("");
                        setAppNo("");
                        setDocDueDate("");
                        setAppDate("");
                        setSearched(false);
                      }}
                    >
                      RESET
                    </button>
                  </div>
                </form>

                <div className="imm-tbl-scroll">
                  <table className="imm-result-table">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>Name</th>
                        <th>Citizen</th>
                        <th>Document No</th>
                        <th>Last Pass Due Date</th>
                        <th>Current Pass Type</th>
                        <th>Renewal Pass Duration (Month)</th>
                        <th>Current Pass Due Date</th>
                        <th>Current Visa Type</th>
                        <th>Application Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={10}>
                          {loading ? "Checking record..." : ""}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </main>
          </div>
        </div>
      ) : (
        <>
          <div className="mc-actions">
            <button
              type="button"
              className="mc-act-btn mc-act-back"
              onClick={() => {
                setRecord(null);
                setSearched(false);
              }}
            >
              &larr; Back to Search
            </button>
            <button
              type="button"
              className="mc-act-btn mc-act-print"
              onClick={() => window.print()}
            >
              &#128438; Print / Save PDF
            </button>
          </div>

          <div className="mc-scroll">
            {/* ═══ PAGE 1 — JABATAN PREMIER SARAWAK ═══ */}
            <div className="mc-page">
              <div className="mc-pi">
                <div className="mc-p1-hdr">
                  <div style={{ width: 120 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      style={{ width: "100%" }}
                      src="/images/malaysia-colling/malaysia-colling-top1.png"
                      alt=""
                    />
                  </div>
                  <div className="mc-p1-hdr-center">
                    <div className="mc-p1-org">JABATAN PREMIER SARAWAK</div>
                    <div className="mc-p1-org-sub">
                      (UNIT PENGURUSAN IMIGRESEN DAN BURUH)
                    </div>
                    <div className="mc-p1-addr">
                      Tingkat 3, Wisma Bapa Malaysia
                      <br />
                      93050 Petra Jaya Kuching
                      <br />
                      <strong>SARAWAK</strong>
                      <br />
                      Telefon Am: 082-446133 | Faks: 082-445116
                      <br />
                      Laman Web:{" "}
                      <span style={{ color: "#0000ff" }}>
                        https://premierdept.sarawak.gov.my
                      </span>
                    </div>
                  </div>
                  <div style={{ width: 120 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      style={{ width: "100%" }}
                      src="/images/malaysia-colling/malaysia-colling-top.png"
                      alt=""
                    />
                  </div>
                </div>

                <div className="mc-border" style={{ height: 1 }} />

                {(hasValue(referenceNumber) || hasValue(letterDate)) && (
                  <div className="mc-p1-ref-row">
                    <span>
                      {hasValue(referenceNumber) && (
                        <>
                          Ruj.kami : <strong>{referenceNumber}</strong>
                        </>
                      )}
                    </span>
                    <span>
                      {hasValue(letterDate) && (
                        <>
                          Tarikh : <strong>{letterDate}</strong>
                        </>
                      )}
                    </span>
                  </div>
                )}

                {(hasValue(companyName) ||
                  hasValue(companyAddressLine1) ||
                  hasValue(companyAddressLine2)) && (
                  <div className="mc-p1-recipient">
                    {hasValue(companyName) && (
                      <>
                        <strong>{companyName}</strong>
                        <br />
                      </>
                    )}
                    {hasValue(companyAddressLine1) && (
                      <>
                        {companyAddressLine1}
                        <br />
                      </>
                    )}
                    {hasValue(companyAddressLine2) && companyAddressLine2}
                  </div>
                )}

                <div className="mc-p1-salute">Tuan,</div>

                <div className="mc-p1-subject">
                  PEMAKLUMAN SURAT KELULUSAN VISA DENGAN RUJUKAN (VDR)
                </div>
                <div className="mc-border" />

                <div className="mc-p1-intro">
                  Dengan hormatnya perkara di atas adalah dirujuk.
                </div>

                <div className="mc-p1-body">
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;... 2.&nbsp;&nbsp;&nbsp;
                  Bersama-sama ini, dilampirkan Surat Kelulusan Visa Dengan
                  Rujukan (VDR) bagi syarikat Tuan untuk tindakan selanjutnya,
                  dengan butiran seperti berikut:
                </div>

                {p1InfoRows.length > 0 && (
                  <div className="mc-p1-info">
                    {p1InfoRows.map(([lbl, val]) => (
                      <div className="mc-p1-info-row" key={lbl}>
                        <span className="mc-p1-info-label">{lbl}</span>
                        <strong>
                          <span>: {val}</span>
                        </strong>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mc-p1-body">
                  3.&nbsp; Sehubungan dengan itu, sebagai prasyarat kepada
                  pengeluaran Pas Lawatan (Kerja Sementara) [PLKS] dan{" "}
                  <em>Non-Sarawakian Identity Card</em> (NSIC), pihak Tuan
                  hendaklah membuat temu janji saringan kesihatan di Fasiliti
                  Perubatan yang berdaftar dengan{" "}
                  <em>Sarawak Foreign Workers Heath Information System</em>{" "}
                  (SAFHIS) dalam tempoh 30 hari dari tarikh kemasukkan Pekerja
                  Bukan Pemastautin ke Sarawak.
                </div>

                <div className="mc-p1-sekian">
                  Sekian, untuk makluman dan tindakan pihak Tuan.
                </div>

                <div className="mc-p1-motto">
                  &ldquo;BERSATU BERUSAHA BERBAKTI&rdquo;
                </div>
                <div className="mc-p1-motto-en">&ldquo;AN HONOUR TO SERVE&rdquo;</div>
                <div className="mc-p1-motto">(RICHARD LON)</div>
                <div className="mc-p1-motto-2">
                  Pengarah <br /> Unit Pengurusan Imigresen Dan Buruh
                  <br />
                  b.p Setiausaha Kerajaan Sarawak
                  <br />
                  (Perhatian: Ini adalah cetakan berkomputer. Tanda tangan tidak
                  diperlukan)
                </div>

                <div className="mc-p1-sig-area">
                  <div className="mc-p1-sig-block">
                    Saya yang menjalankan amanah,
                    <br />
                    <br />
                    <strong>(RICHARD LON)</strong>
                    <br />
                    Pengarah
                    <br />
                    Unit Pengurusan Imigresen Dan Buruh
                    <br />
                    b.p Setiausaha Kerajaan Sarawak
                    <br />
                    <span className="mc-p1-sig-note">
                      (Perhatian: Ini adalah cetakan berkomputer. Tanda tangan
                      tidak diperlukan)
                    </span>
                  </div>
                  {qrUrl && (
                    <div className="mc-p1-qr-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={qrUrl} alt="QR Code" />
                      <div className="mc-p1-qr-label">VIEW VDR ONLINE</div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 14 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    style={{ width: "100%" }}
                    src="/images/malaysia-colling/malaysia-colling1-footer.png"
                    alt=""
                  />
                  <p style={{ textAlign: "center", marginTop: 4 }}>
                    CERTIFIED TO ISO 37001:2016
                  </p>
                  <p style={{ textAlign: "center" }}>
                    CERT. NO. : <strong>ABMS 00338</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* ═══ PAGE 2 — JABATAN IMIGRESEN (Mukasurat 1/2) ═══ */}
            <div className="mc-page">
              <div className="mc-pi">
                <div className="mc-p2-hdr">
                  <div className="mc-p2-hdr-left">
                    <div style={{ width: 120 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        style={{ width: "100%" }}
                        src="/images/malaysia-colling/malaysia-colling2-top.png"
                        alt=""
                      />
                    </div>
                    <div>
                      <div className="mc-p2-org">JABATAN IMIGRESEN MALAYSIA,</div>
                      <div className="mc-p2-org-sub">NEGERI SARAWAK,</div>
                      <div className="mc-p2-org-addr">
                        Tingkat 1 &amp; 2, Bangunan Sultan Iskandar,
                        <br />
                        Jalan Simpang Tiga,
                        <br />
                        93550 Kuching,
                        <br />
                        SARAWAK
                      </div>
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        width: "100%",
                      }}
                    >
                      <div style={{ width: 80 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          style={{ width: "100%" }}
                          src="/images/malaysia-colling/malaysia-colling2-top2.png"
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="mc-p2-contact">
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }}>Telefon</p>
                        <p>082-245661 / 230280</p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }}>Faks</p>
                        <p>
                          082-240390 <i>(Pejabat Pengarah)</i>
                        </p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }} />
                        <p>
                          082-428606 <i>(Bhg. Khidmat Pengurusan)</i>
                        </p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }} />
                        <p>
                          082-236042 <i>(Bhg. Keselamatan &amp; Pasport)</i>
                        </p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }} />
                        <p>
                          082-243606 <i>(Bhg. Pekerja Asing)</i>
                        </p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }} />
                        <p>
                          082-236010 <i>(Bhg. Pas Pengajian)</i>
                        </p>
                      </div>
                      <div className="mc-p2-hdr-right">
                        <p style={{ width: 32 }} />
                        <p>
                          082-230054 <i>(Bhg. Visa, Pas &amp; Permit)</i>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mc-p23-ref-block">
                    {hasValue(referenceNumber) && (
                      <div className="mc-p23-ref-num">{referenceNumber}</div>
                    )}
                    {hasValue(letterDate) && (
                      <div className="mc-p23-ref-date">{letterDate}</div>
                    )}
                    {hasValue(referenceNumber) && (
                      <div className="mc-p23-barcode">
                        <svg ref={barcodeRef1} />
                      </div>
                    )}
                  </div>

                  <div className="mc-font2">
                    {(hasValue(companyFullName) ||
                      hasValue(companyAddressLine1) ||
                      hasValue(companyAddressLine2)) && (
                      <div className="mc-p2-recipient">
                        {hasValue(companyFullName) && (
                          <>
                            {companyFullName}
                            <br />
                          </>
                        )}
                        {hasValue(companyAddressLine1) && (
                          <>
                            {companyAddressLine1}
                            <br />
                          </>
                        )}
                        {hasValue(companyAddressLine2) && companyAddressLine2}
                      </div>
                    )}

                    <div className="mc-p2-salute">Tuan,</div>

                    <div className="mc-p2-subject">
                      SURAT KELULUSAN VISA DENGAN RUJUKAN
                    </div>

                    <div className="mc-p2-body">
                      Dengan hormatnya pohon perhatian tuan kepada perkara di
                      atas. Adalah dimaklumkan bahawa permohonan membawa masuk
                      seramai{" "}
                      <strong>{totalWorkers || String(workers.length || "")}</strong>{" "}
                      orang pekerja asing warganegara{" "}
                      <strong>{workerNationality}</strong> telah diluluskan
                      melalui surat <strong>{licenseVDRRef}</strong>
                      {hasValue(quotaApprovalDate) && (
                        <>
                          {" "}
                          bertarikh <strong>{quotaApprovalDate}</strong>
                        </>
                      )}
                      .
                    </div>

                    <div className="mc-p2-body">
                      2.&nbsp; Pihak tuan dibenarkan membawa masuk sejumlah{" "}
                      <strong>{totalWorkers || String(workers.length || "")}</strong>{" "}
                      orang pekerja asing warganegara{" "}
                      <strong>{workerNationality}</strong> seperti senarai di
                      bawah. Sehubungan dengan itu, pihak tuan dikehendaki
                      mematuhi syarat-syarat berikut:
                    </div>

                    <ul className="mc-p2-conditions">
                      <li>
                        <strong>2.1</strong>&nbsp; Pekerja asing dibenarkan
                        memasuki Malaysia setelah mendapat visa dari Pejabat
                        Perwakilan Malaysia di luar negara, serta Fas Khas yang
                        dikeluarkan di mana-mana pintu masuk dengan syarat
                        mereka memasuki negara ini sama ada melalui jalan laut,
                        darat, atau udara yang diwartakan.
                      </li>
                      <li>
                        <strong>2.2</strong>&nbsp; Majikan hendaklah menunggu di
                        pintu masuk untuk menuntut pekerja asing yang diluluskan
                        semasa pekerja asing tersebut tiba di negara ini. Urusan
                        pengambilan pekerja asing hendaklah dibuat dalam tempoh{" "}
                        <strong>6 jam selepas ketibaan</strong>. Sekiranya
                        majikan gagal mematuhi tempoh tersebut maka pekerja
                        asing berkenaan akan dihantar pulang manakala majikan
                        akan disenarai hitam dan pekerja asing gantian sama
                        sekali tidak dibenarkan.
                      </li>
                      <li>
                        <strong>2.3</strong>&nbsp; Pemeriksaan kesihatan
                        hendaklah dibuat di negara asal dan juga di
                        klinik-klinik yang berdaftar dan diiktiraf oleh Sarawak
                        Foreigners Health Information System (SAFHIS)
                        selewat-lewatnya 3 hari selepas ketibaan. Hanya pekerja
                        asing yang disahkan sihat sahaja dibenarkan bekerja
                        manakala pekerja asing yang disahkan tidak sihat
                        hendaklah dihantar pulang dengan segera ke negara asal
                        menggunakan Memo Periksa Keluar.
                      </li>
                      <li>
                        <strong>2.4</strong>&nbsp; Majikan dikehendaki mengurus
                        endosemen PL(KS) di Pejabat Imigresen yang mengeluarkan
                        surat VDR ini dalam tempoh 30 hari dari tarikh ketibaan.
                      </li>
                      <li>
                        <strong>2.5</strong>&nbsp; Majikan hendaklah hadir
                        sendiri di Jabatan Imigresen untuk semua urusan
                        berkaitan dengan pekerja asing yang telah diluluskan.
                      </li>
                      <li>
                        <strong>2.6</strong>&nbsp; Majikan hendaklah membuat
                        permohonan untuk Memo Periksa Keluar sekiranya pekerja
                        asing ingin kembali ke negara asal dan tidak lagi mahu
                        meneruskan perkhidmatannya. Jika gagal, pekerja asing
                        tersebut dianggap lari dari majikan dan wang cagaran
                        akan disita.
                      </li>
                    </ul>

                    {(hasValue(validityStartDate) ||
                      hasValue(validityEndDate)) && (
                      <div className="mc-p2-body">
                        3.&nbsp; Surat kelulusan VDR ini sah selama{" "}
                        <strong>4 </strong>bulan dari{" "}
                        <strong>{validityStartDate}</strong> sehingga{" "}
                        <strong>{validityEndDate}</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mc-p2-pagenum">Mukasurat: 1/2</div>
                <div className="mc-border" />
              </div>
            </div>

            {/* ═══ PAGE 3 — SENARAI PEKERJA (Mukasurat 2/2) ═══ */}
            <div className="mc-page">
              <div className="mc-pi">
                <div className="mc-p3-top-ref">
                  <div style={{ textAlign: "right" }}>
                    {hasValue(referenceNumber) && (
                      <div className="mc-p23-ref-num">{referenceNumber}</div>
                    )}
                    {hasValue(letterDate) && (
                      <div className="mc-p23-ref-date">{letterDate}</div>
                    )}
                    {hasValue(referenceNumber) && (
                      <div className="mc-p23-barcode">
                        <svg ref={barcodeRef2} />
                        <div className="mc-p23-barcode-label">
                          {referenceNumber}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mc-font2">
                  {workers.length > 0 && (
                    <table className="mc-wk-table">
                      <thead>
                        <tr>
                          <th style={{ textAlign: "center" }}>Bil</th>
                          <th>Nama</th>
                          <th>Jawatan</th>
                          <th>Warganegara</th>
                          <th>Dokumen Perjalanan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {workers.map((w, i) => (
                          <tr key={`${w.document || w.name || i}-${i}`}>
                            <td>{i + 1}</td>
                            <td>{w.name || ""}</td>
                            <td>{w.position || defaultPosition || ""}</td>
                            <td>{w.nationality || workerNationality || ""}</td>
                            <td>{w.document || ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <div className="mc-p2-body">
                    Kami amat menghargai kerjasama tuan dalam mematuhi semua
                    syarat yang ditetapkan.
                    <br />
                    Terima kasih kerana menggunakan perkhidmatan di Jabatan
                    Imigresen Malaysia.
                  </div>
                  <div className="mc-p2-body">
                    <strong>&ldquo;MALAYSIA MADANI&rdquo;</strong>
                    <br />
                    <strong>&ldquo;BERKHIDMAT UNTUK NEGARA&rdquo;</strong>
                    <br />
                    <strong>&ldquo;INTEGRITI PROFESIONAL MESRA&rdquo;</strong>
                  </div>

                  <div className="mc-p2-body" style={{ marginTop: 6 }}>
                    Saya yang menjalankan amanah,
                  </div>
                  <div className="mc-p3-sig-block">
                    KETUA BAHAGIAN PEKERJA ASING
                    <br />
                    b.p Pengarah Imigresen Malaysia Negeri Sarawak
                  </div>

                  <div className="mc-p3-sk">
                    <div style={{ marginBottom: 4 }}>S.K:</div>
                    <div className="mc-p3-sk-row">
                      <div className="mc-p3-sk-col">
                        <span className="mc-p3-sk-num">1.</span> KUCHING
                        <br />
                        &nbsp;&nbsp;&nbsp;JABATAN IMIGRESEN NEGERI SARAWAK
                        <br />
                        &nbsp;&nbsp;&nbsp;TINGKAT 1 &amp; 2, BANGUNAN SULTAN
                        ISKANDAR
                        <br />
                        &nbsp;&nbsp;&nbsp;JALAN SIMPANG TIGA
                        <br />
                        &nbsp;&nbsp;&nbsp;93550 KUCHING
                      </div>
                      <div className="mc-p3-sk-col">
                        <span className="mc-p3-sk-num">2.</span> PEJABAT
                        IMIGRESEN LT BINTULU
                        <br />
                        &nbsp;&nbsp;&nbsp;LT BINTULU JLN BINTULU SIBU
                        <br />
                        &nbsp;&nbsp;&nbsp;97000
                        <br />
                        &nbsp;&nbsp;&nbsp;BINTULU
                      </div>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <span className="mc-p3-sk-num">3.</span> DHAKA
                      <br />
                      &nbsp;&nbsp;&nbsp;HOUSE NO. 19 ROAD NO. 6
                      <br />
                      &nbsp;&nbsp;&nbsp;BARIDHARA, DHAKA 1212
                      <br />
                      &nbsp;&nbsp;&nbsp;THE PEOPLE&apos;S REPUBLIC OF BANGLADESH
                    </div>
                  </div>

                  <div className="mc-p3-note">
                    -Mohon kerjasama pihak Pejabat Perwakilan untuk memberi
                    kemudahan visa seperti
                    <br />
                    kelulusan yang terdapat dalam sistem komputer jabatan.
                  </div>

                  {(hasValue(licenseVDRRef) || hasValue(totalWorkers)) && (
                    <div className="mc-p3-footer-row">
                      <span>
                        {hasValue(licenseVDRRef) &&
                          `No. Rujukan : ${licenseVDRRef}`}
                      </span>
                      <span>
                        {hasValue(totalWorkers) && `Jumlah: ${totalWorkers}`}
                      </span>
                    </div>
                  )}

                  <strong className="mc-p3-note">
                    (Perhatian: Ini adalah cetakan berkomputer. Tanda tangan
                    tidak diperlukan)
                  </strong>

                  <div className="mc-p3-pagenum">Mukasurat: 2/2</div>
                  <div className="mc-border" />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function MalaysiaCollingVerify(props: { categorySlug?: string }) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
      }
    >
      <MalaysiaCollingVerifyInner {...props} />
    </Suspense>
  );
}
