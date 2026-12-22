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

function FijiImmi2VerifyInner({ categorySlug = "fiji-v2" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [passportInput, setPassportInput] = useState("");
  const [permitInput, setPermitInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
    setSearched(true);
    setRecord(null);
    setErrorMessage("");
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
        setErrorMessage(json?.message || "No matching Fiji permit record found.");
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport") || searchParams.get("search") || "";
    const perm = searchParams.get("permit_number") || searchParams.get("permit") || "";
    if (id) void runSearch({ id });
    else if (p || perm) {
      if (p) setPassportInput(p);
      if (perm) setPermitInput(perm);
      void runSearch({ q: p || perm });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = passportInput.trim();
    const perm = permitInput.trim();
    if (!p && !perm) return;
    if (p && perm) void runSearch({ passport: p, q: perm });
    else void runSearch({ q: p || perm });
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
  const isValid = ["", "active", "approved", "verified", "success", "issued"].includes(
    rawStatus.toLowerCase()
  );

  return (
    <div className="fj2-root">
      <style>{`
        .fj2-root { font-family: Arial, Helvetica, sans-serif; background: #cbd5e1; color: #000; min-height: 100vh; display: flex; flex-direction: column; }
        .fj2-header { background: #fff url('/images/fiji-immi2/Header-1.svg') center/cover; border-bottom: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,.05); }
        .fj2-header-in { max-width: 1200px; margin: 0 auto; padding: 14px 20px; display: flex; align-items: center; gap: 15px; }
        .fj2-header-in img { width: 66px; height: 66px; object-fit: contain; }
        .fj2-logo-text { border-left: 1px solid #000; padding-left: 16px; font-size: 21px; font-weight: 700; line-height: 1.2; color: #000; }
        .fj2-navbg { background: #101b3b; }
        .fj2-nav { max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; padding: 0 12px; }
        .fj2-nav a { color: #fff; text-decoration: none; padding: 12px 16px; font-size: 13.5px; font-weight: 600; }
        .fj2-nav a.active { background: #304ffe; }
        .fj2-hero { background: #0b1b4a; color: #fff; text-align: center; padding: 26px 18px; }
        .fj2-hero h1 { font-size: 22px; font-weight: 700; line-height: 1.3; margin: 0 0 10px; }
        .fj2-hero p { font-size: 13.5px; color: #e2e8f0; line-height: 1.45; max-width: 560px; margin: 0 auto; }
        .fj2-swrap { max-width: 800px; width: calc(100% - 28px); margin: 18px auto; background: #fff; padding: 24px; border-radius: 14px; box-shadow: 0 4px 20px rgba(15,28,77,.08); }
        .fj2-form { display: flex; flex-direction: column; gap: 16px; }
        .fj2-field { display: flex; flex-direction: column; gap: 8px; }
        .fj2-label { font-size: 14px; font-weight: 600; color: #111827; }
        .fj2-req { color: #ef4444; }
        .fj2-inpwrap { position: relative; display: flex; align-items: center; }
        .fj2-input { width: 100%; padding: 12px 38px 12px 16px; font-size: 14px; background: #f1f3f6; border: 1px solid #e2e8f0; border-radius: 10px; outline: none; color: #111827; }
        .fj2-input:focus { border-color: #0b1b4a; background: #fff; }
        .fj2-clear { position: absolute; right: 12px; background: none; border: none; color: #475569; font-size: 18px; cursor: pointer; padding: 4px; }
        .fj2-actions { display: flex; justify-content: center; margin-top: 4px; }
        .fj2-btn { padding: 11px 36px; background: #0b1b4a; color: #fff; font-size: 15px; font-weight: 700; border: none; border-radius: 999px; cursor: pointer; box-shadow: 0 4px 12px rgba(11,27,74,.25); }
        .fj2-btn:hover { background: #061233; }
        .fj2-err { max-width: 800px; width: calc(100% - 28px); margin: 14px auto; background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; padding: 14px 20px; border-radius: 6px; font-weight: 700; }
        .fj2-sum { max-width: 640px; width: calc(100% - 28px); margin: 20px auto 36px; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(15,28,77,.08); }
        .fj2-sum-head { background: #0b1b4a; color: #fff; font-size: 19px; font-weight: 700; padding: 16px 20px; }
        .fj2-sum-body { padding: 16px 18px; }
        .fj2-badge { display: flex; justify-content: space-between; align-items: center; gap: 10px; border: 1.5px solid #86efac; background: #f0fdf4; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; }
        .fj2-badge.bad { border-color: #fca5a5; background: #fef2f2; }
        .fj2-badge .lbl { font-weight: 700; letter-spacing: .6px; color: #64748b; font-size: 12.5px; }
        .fj2-badge .val { font-weight: 700; color: #15803d; font-size: 15.5px; text-align: right; display: inline-flex; align-items: center; gap: 6px; }
        .fj2-badge.bad .val { color: #b91c1c; }
        .fj2-check { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; background: #16a34a; color: #fff; font-size: 11px; font-weight: 700; }
        .fj2-row { display: flex; justify-content: space-between; gap: 14px; padding: 13px 0; border-bottom: 1px solid #e5e7eb; font-size: 14.5px; }
        .fj2-row:last-child { border-bottom: none; }
        .fj2-row .k { color: #64748b; }
        .fj2-row .v { font-weight: 700; text-align: right; color: #000; word-break: break-word; }
        .fj2-footer { background: #1a237e; color: #fff; margin-top: auto; padding: 24px 20px; text-align: center; font-size: 13px; }
      `}</style>

      <header className="fj2-header">
        <div className="fj2-header-in">
          <img src="/images/fiji-immi2/fiji-logo.png" alt="Fiji Immigration Logo" />
          <div className="fj2-logo-text">
            Ministry of <br /> Immigration - Fiji
          </div>
        </div>
      </header>
      <div className="fj2-navbg">
        <nav className="fj2-nav">
          <a href="#top">Home</a>
          <a href="#top" className="active">
            Verify Work Permit
          </a>
          <a href="#top">Travel Requirements</a>
          <a href="#top">About Us</a>
          <a href="#top">Contact Us</a>
        </nav>
      </div>

      <div className="fj2-hero">
        <h1>Permit / Exemption / PIUplift Validation</h1>
        <p>Please provide your Passport Number and Permit/Exemption/Application No to verify.</p>
      </div>

      <main style={{ flex: 1 }}>
        <div className="fj2-swrap">
          <form className="fj2-form" onSubmit={handleSubmit}>
            <div className="fj2-field">
              <label className="fj2-label" htmlFor="fj2-pass">
                Passport No <span className="fj2-req">*</span>
              </label>
              <div className="fj2-inpwrap">
                <input
                  id="fj2-pass"
                  type="text"
                  className="fj2-input"
                  placeholder="e.g. Passport Number"
                  value={passportInput}
                  onChange={(e) => setPassportInput(e.target.value)}
                  required
                />
                {passportInput && (
                  <button
                    type="button"
                    className="fj2-clear"
                    onClick={() => setPassportInput("")}
                    aria-label="Clear"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>
            <div className="fj2-field">
              <label className="fj2-label" htmlFor="fj2-perm">
                Permit / Exemption / Application No <span className="fj2-req">*</span>
              </label>
              <div className="fj2-inpwrap">
                <input
                  id="fj2-perm"
                  type="text"
                  className="fj2-input"
                  placeholder="e.g. WP4576781030"
                  value={permitInput}
                  onChange={(e) => setPermitInput(e.target.value)}
                  required
                />
                {permitInput && (
                  <button
                    type="button"
                    className="fj2-clear"
                    onClick={() => setPermitInput("")}
                    aria-label="Clear"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>
            <div className="fj2-actions">
              <button type="submit" className="fj2-btn" disabled={loading}>
                {loading ? "Verifying..." : "Verify"}
              </button>
            </div>
          </form>
        </div>

        {searched && !loading && errorMessage && <div className="fj2-err">{errorMessage}</div>}

        {record && (
          <div className="fj2-sum">
            <div className="fj2-sum-head">Primary Applicant Details</div>
            <div className="fj2-sum-body">
              <div className={`fj2-badge ${isValid ? "" : "bad"}`}>
                <span className="lbl">STATUS</span>
                <span className="val">
                  {isValid && <span className="fj2-check">&#10003;</span>}
                  {rawStatus || "Active"}
                </span>
              </div>
              <div className={`fj2-badge ${isValid ? "" : "bad"}`}>
                <span className="lbl">VALIDITY DATE</span>
                <span className="val">{validity}</span>
              </div>
              <div className="fj2-row">
                <span className="k">Applicant Name :</span>
                <span className="v">{fullName}</span>
              </div>
              <div className="fj2-row">
                <span className="k">Permit No / Permit Type :</span>
                <span className="v">
                  {permitNumber} / {visaType}
                </span>
              </div>
              <div className="fj2-row">
                <span className="k">Passport No :</span>
                <span className="v">{passportNumber}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="fj2-footer">
        <p>&copy; {new Date().getFullYear()} Ministry of Immigration - Fiji. All rights reserved.</p>
      </footer>
    </div>
  );
}

export function FijiImmi2Verify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <FijiImmi2VerifyInner {...props} />
    </Suspense>
  );
}
