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

function formatValidity(issuedDate: string, expireDate: string, explicit: string): string {
  if (explicit) return explicit;
  if (issuedDate && expireDate) return `${issuedDate} - ${expireDate}`;
  if (issuedDate) {
    const dt = new Date(issuedDate);
    if (!Number.isNaN(dt.getTime())) {
      const end = new Date(dt);
      end.setFullYear(end.getFullYear() + 3);
      const fmt = (d: Date) =>
        d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
      return `${fmt(dt)} - ${fmt(end)}`;
    }
    return issuedDate;
  }
  return "-";
}

function FijiImmiVerifyInner({
  categorySlug = "republicoffiji",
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
        setErrorMessage(json?.message || "No matching Republic of Fiji work permit found.");
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q =
      searchParams.get("search") ||
      searchParams.get("q") ||
      searchParams.get("passport") ||
      searchParams.get("permit_number") ||
      searchParams.get("case_no") ||
      "";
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

  const fullName = record ? record.fullName || "" : "";
  const passportNumber = record ? record.passportNumber || "" : "";
  const permitNumber = record
    ? record.visaNumber || getExtra(record, "permit_number")
    : "";
  const visaType = record ? record.visaType || "Work Permit" : "";
  const issuedDate = record ? record.issueDate || "" : "";
  const expireDate = record ? record.expireDate || "" : "";
  const validity = record
    ? formatValidity(issuedDate, expireDate, getExtra(record, "validity_period"))
    : "-";
  const rawStatus = (record?.status || "Active").trim();
  const isValid = ["", "active", "approved", "verified", "success", "issued", "granted"].includes(
    rawStatus.toLowerCase()
  );

  return (
    <div className="fji-root">
      <style>{`
        .fji-root { font-family: Arial, Helvetica, sans-serif; background: #cbd5e1; color: #000; min-height: 100vh; display: flex; flex-direction: column; }
        .fji-header { background: #fff url('/images/fiji-immi/Header-1.svg') center/cover; border-bottom: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,.05); }
        .fji-header-in { max-width: 1200px; margin: 0 auto; padding: 15px 20px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .fji-logo { display: flex; align-items: center; gap: 15px; }
        .fji-logo img { width: 70px; height: 70px; object-fit: contain; }
        .fji-logo-text { border-left: 1px solid #000; padding-left: 20px; font-size: 22px; font-weight: 700; line-height: 1.2; color: #000; }
        .fji-navbg { background: #101b3b; }
        .fji-nav { max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; padding: 0 12px; }
        .fji-nav a { color: #fff; text-decoration: none; padding: 13px 18px; font-size: 14px; font-weight: 600; }
        .fji-nav a.active, .fji-nav a:hover { background: #304ffe; }
        .fji-swrap { max-width: 800px; margin: 22px auto; background: #fff; padding: 24px; border-radius: 8px; box-shadow: 0 4px 24px rgba(0,0,0,.15); width: calc(100% - 28px); }
        .fji-stitle { font-size: 20px; font-weight: 700; color: #003087; margin-bottom: 8px; }
        .fji-snote { font-size: 14px; color: #555; margin-bottom: 16px; }
        .fji-label { font-size: 14px; font-weight: 600; color: #111827; margin-bottom: 6px; display: block; }
        .fji-inpwrap { position: relative; display: flex; align-items: center; }
        .fji-input { width: 100%; padding: 12px 38px 12px 16px; font-size: 14px; background: #f1f3f6; border: 1px solid #e2e8f0; border-radius: 10px; outline: none; color: #111827; }
        .fji-input:focus { border-color: #0b1b4a; background: #fff; }
        .fji-clear { position: absolute; right: 12px; background: none; border: none; color: #475569; font-size: 18px; cursor: pointer; }
        .fji-sbtn { margin-top: 16px; padding: 11px 36px; background: #0b1b4a; color: #fff; font-size: 15px; font-weight: 700; border: none; border-radius: 999px; cursor: pointer; box-shadow: 0 4px 12px rgba(11,27,74,.25); }
        .fji-err { max-width: 800px; width: calc(100% - 28px); margin: 14px auto; background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; padding: 14px 20px; border-radius: 6px; font-weight: 700; }
        .fji-sum { max-width: 640px; width: calc(100% - 28px); margin: 20px auto 40px; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,.08); }
        .fji-sum-head { background: #0f1c4d; color: #fff; font-size: 20px; font-weight: 700; padding: 18px 22px; }
        .fji-sum-body { padding: 18px 22px; }
        .fji-badge { display: flex; justify-content: space-between; align-items: center; gap: 10px; border: 2px solid #86efac; background: #f0fdf4; border-radius: 12px; padding: 14px 18px; margin-bottom: 12px; }
        .fji-badge.bad { border-color: #fca5a5; background: #fef2f2; }
        .fji-badge .lbl { font-weight: 700; letter-spacing: 1px; color: #475569; font-size: 13px; }
        .fji-badge .val { font-weight: 700; color: #166534; font-size: 17px; text-align: right; }
        .fji-badge.bad .val { color: #b91c1c; }
        .fji-row { display: flex; justify-content: space-between; gap: 14px; padding: 14px 0; border-bottom: 1px solid #e5e7eb; font-size: 15px; }
        .fji-row:last-child { border-bottom: none; }
        .fji-row .k { color: #64748b; }
        .fji-row .v { font-weight: 700; text-align: right; color: #000; word-break: break-word; }
        .fji-footer { background: #1a237e; color: #fff; margin-top: auto; padding: 28px 20px; text-align: center; font-size: 13px; }
      `}</style>

      <header className="fji-header">
        <div className="fji-header-in">
          <div className="fji-logo">
            <img src="/images/fiji-immi/fiji-logo.png" alt="Fiji Immigration Logo" />
            <div className="fji-logo-text">
              Ministry of <br /> Immigration - Republic of Fiji
            </div>
          </div>
        </div>
      </header>
      <div className="fji-navbg">
        <nav className="fji-nav">
          <a href="#top">Home</a>
          <a href="#top" className="active">
            Verify Work Permit
          </a>
          <a href="#top">Travel Requirements</a>
          <a href="#top">About Us</a>
          <a href="#top">Contact Us</a>
        </nav>
      </div>

      <main style={{ flex: 1, padding: "12px 0 36px" }}>
        <div className="fji-swrap">
          <h1 className="fji-stitle">Verify Republic Fiji Work Permit</h1>
          <p className="fji-snote">
            Enter Passport Number, Permit Number, or Case Number to check verification status.
          </p>
          <form onSubmit={handleSubmit}>
            <label className="fji-label" htmlFor="fji-q">
              Passport / Permit / Case No <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <div className="fji-inpwrap">
              <input
                id="fji-q"
                type="text"
                className="fji-input"
                placeholder="e.g. Passport Number or Permit Number"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                required
              />
              {keyword && (
                <button
                  type="button"
                  className="fji-clear"
                  onClick={() => setKeyword("")}
                  aria-label="Clear"
                >
                  &times;
                </button>
              )}
            </div>
            <div style={{ textAlign: "center" }}>
              <button type="submit" className="fji-sbtn" disabled={loading}>
                {loading ? "Verifying..." : "Verify"}
              </button>
            </div>
          </form>
        </div>

        {searched && !loading && errorMessage && <div className="fji-err">{errorMessage}</div>}

        {record && (
          <div className="fji-sum">
            <div className="fji-sum-head">Primary Applicant Details</div>
            <div className="fji-sum-body">
              <div className={`fji-badge ${isValid ? "" : "bad"}`}>
                <span className="lbl">STATUS</span>
                <span className="val">{isValid ? "Valid" : rawStatus}</span>
              </div>
              <div className={`fji-badge ${isValid ? "" : "bad"}`}>
                <span className="lbl">VALIDITY DATE</span>
                <span className="val">{validity}</span>
              </div>
              <div className="fji-row">
                <span className="k">Applicant Name :</span>
                <span className="v">{fullName}</span>
              </div>
              <div className="fji-row">
                <span className="k">Permit No / Permit Type :</span>
                <span className="v">
                  {permitNumber} / {visaType}
                </span>
              </div>
              <div className="fji-row">
                <span className="k">Passport No :</span>
                <span className="v">{passportNumber}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="fji-footer">
        <p>&copy; {new Date().getFullYear()} Ministry of Immigration - Republic of Fiji.</p>
        <p style={{ marginTop: 6, color: "#b0bec5" }}>
          Work Permit Verification Service | Republic of Fiji Islands
        </p>
      </footer>
    </div>
  );
}

export function FijiImmiVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <FijiImmiVerifyInner {...props} />
    </Suspense>
  );
}
