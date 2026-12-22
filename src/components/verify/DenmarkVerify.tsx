"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  refNumber?: string;
  fullName?: string;
  passportNumber?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  extraData?: Record<string, unknown>;
}

function pick(rec: VerifyRecord, keys: string[], extraKeys: string[] = []): string {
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

function DenmarkVerifyInner({ categorySlug = "denmark-permit" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [refInput, setRefInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [showCookie, setShowCookie] = useState(true);

  async function runSearch(params: { id?: string; ref?: string; name?: string }) {
    setLoading(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      else if (params.ref) qs.set("q", params.ref);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMsg("No application record found matching the provided Reference / File Number and Name. Please check your credentials and try again.");
        return;
      }
      if (params.name) {
        const recName = pick(data.record, ["fullName"], ["full_name"]).toLowerCase();
        if (recName && !recName.includes(params.name.toLowerCase())) {
          setErrorMsg("Applicant name does not match the provided Reference / File Number.");
          return;
        }
      }
      setRecord(data.record);
    } catch {
      setErrorMsg("Verification service temporarily unavailable. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const ref = (searchParams.get("ref") || searchParams.get("passport") || searchParams.get("q") || "").trim();
    const name = (searchParams.get("name") || "").trim();
    if (id) runSearch({ id });
    else if (ref) {
      setRefInput(ref);
      setNameInput(name);
      runSearch({ ref, name });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fullName = record ? pick(record, ["fullName"], ["full_name"]) : "";
  const refNo = record ? pick(record, ["refNumber"], ["ref_no"]) : "";
  const fileNo = record ? pick(record, [], ["file_no"]) : "";
  const employer = record ? pick(record, [], ["employer_name"]) : "";
  const dateApproved = record ? pick(record, ["issueDate"], ["date_approved"]) : "";
  const expiredDate = record ? pick(record, ["expireDate"], ["expired_date"]) : "";
  const lawFirm = record ? pick(record, [], ["immigration_law_firm"]) : "";
  const embassy = record ? pick(record, [], ["embassy_country"]) || "India" : "India";
  const attacheName = record ? pick(record, [], ["attache_name"]) || "Mrs. Ashima Thukral," : "Mrs. Ashima Thukral,";
  const attacheEmail = record ? pick(record, [], ["attache_email"]) || "delambvisa@diplomats.com" : "delambvisa@diplomats.com";
  const officerName = record ? pick(record, [], ["officer_name"]) || "Kaare Dybvad" : "Kaare Dybvad";
  const officerTitle = record ? pick(record, [], ["officer_title"]) || "Approval Officer" : "Approval Officer";
  const status = record ? pick(record, ["status"], ["status"]) || "Active" : "Active";
  const expFormatted = expiredDate ? (expiredDate.startsWith("(") ? expiredDate : `(${expiredDate})`) : "";

  return (
    <div className="dk-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=swap');
        .dk-root { font-family: 'Open Sans', 'Segoe UI', sans-serif; background: #fff; color: #212529; line-height: 1.6; font-size: 15px; min-height: 100vh; display: flex; flex-direction: column; }
        .dk-root * { box-sizing: border-box; }
        .dk-header { border-bottom: 1px solid #e2e8f0; background: #fff; position: sticky; top: 0; z-index: 100; box-shadow: 0 1px 4px rgba(0,0,0,0.04); }
        .dk-htop { max-width: 1200px; margin: 0 auto; padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .dk-country { display: flex; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 999px; padding: 8px 18px; gap: 12px; font-size: 14px; font-weight: 600; }
        .dk-nav { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: flex; gap: 26px; list-style: none; overflow-x: auto; white-space: nowrap; }
        .dk-nav li a { display: block; padding: 12px 2px 14px; text-decoration: none; color: #334155; font-weight: 600; font-size: 14.5px; border-bottom: 3px solid transparent; }
        .dk-nav li a.active { color: #c2410c; border-bottom-color: #c2410c; font-weight: 700; }
        .dk-container { max-width: 1200px; width: 100%; margin: 0 auto; padding: 24px 20px 60px; flex: 1; }
        .dk-card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 28px; margin: 28px 0; max-width: 900px; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
        .dk-fgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .dk-input { border: 1px solid #94a3b8; border-radius: 6px; padding: 12px 14px; font-size: 14.5px; color: #000; background: #fff; width: 100%; }
        .dk-btn { background: #9a3412; color: #fff; border: none; border-radius: 6px; padding: 13px 28px; font-size: 15px; font-weight: 700; cursor: pointer; margin-top: 14px; display: inline-flex; align-items: center; gap: 8px; }
        .dk-result { max-width: 900px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; margin: 32px 0; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .dk-doc-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; background: #f1f5f9; padding: 20px; border-radius: 8px; border: 1px solid #cbd5e1; margin-top: 24px; }
        .dk-permit { position: relative; width: 794px; height: 1123px; margin: 0 auto; background: #fff; box-shadow: 0 4px 20px rgba(0,0,0,0.15); text-align: left; }
        .dk-overlay { position: absolute; background: #fff; color: #000; line-height: 1.45; }
        .dk-footer { background: #1e293b; color: #cbd5e1; padding: 40px 20px 30px; font-size: 13.5px; margin-top: auto; }
        .dk-cookie { position: fixed; bottom: 20px; left: 20px; max-width: 460px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 18px; box-shadow: 0 10px 30px rgba(0,0,0,0.22); z-index: 999; font-size: 12.5px; color: #334155; }
        @media (max-width: 768px) { .dk-fgrid { grid-template-columns: 1fr; } }
        @media print {
          @page { size: A4 portrait; margin: 0; }
          .dk-header, .dk-no-print, .dk-footer, .dk-cookie { display: none !important; }
          .dk-container, .dk-result, .dk-doc-scroll { margin: 0; padding: 0; border: none; box-shadow: none; background: transparent; max-width: none; overflow: visible; }
          .dk-permit { width: 210mm; height: 297mm; box-shadow: none; }
        }
      `}</style>

      <header className="dk-header">
        <div className="dk-htop">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/denmark/vfs-logo.svg" alt="VFS.GLOBAL" style={{ height: 48 }} />
          <div className="dk-country">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><img src="/images/denmark/bangladesh-flag.svg" alt="BD" style={{ width: 24, height: 16 }} />Bangladesh</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/denmark/plane-icon.svg" alt="to" style={{ width: 16, opacity: 0.7 }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><img src="/images/denmark/denmark-flag.svg" alt="DK" style={{ width: 24, height: 16 }} />Denmark</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/denmark/search-icon.svg" alt="Search" style={{ width: 18 }} />
            <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", padding: "6px 12px", borderRadius: 6, fontSize: 13.5, fontWeight: 600 }}>English ▼</div>
          </div>
        </div>
        <ul className="dk-nav">
          {["Home","Apply for a visa","Book an appointment","Attend a centre","Premium services","Track your application"].map((item, i) => (
            <li key={item}><a href="#track" className={i === 5 ? "active" : ""}>{item}</a></li>
          ))}
        </ul>
      </header>

      <main className="dk-container" id="track">
        <div className="dk-no-print">
          <div style={{ fontSize: 13.5, color: "#64748b", marginBottom: 20 }}>Home → Track your application</div>
          <h1 style={{ fontSize: 34, fontWeight: 800, color: "#1e293b", margin: "0 0 16px" }}>Track an application</h1>
          <p style={{ fontSize: 15, color: "#334155", maxWidth: 960, marginBottom: 14 }}>
            Use the Reference Number present on the invoice/receipt issued by the Visa Application Centre along with your last name to track your visa application status online.
          </p>

          <section className="dk-card">
            <div style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/denmark/search-icon.svg" alt="" style={{ width: 20 }} />
              Track Online Visa / Permit Status
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!refInput.trim()) return;
                runSearch({ ref: refInput.trim(), name: nameInput.trim() });
              }}
            >
              <div className="dk-fgrid">
                <div>
                  <label htmlFor="dk-ref" style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#334155", marginBottom: 6 }}>Reference Number or File Number *</label>
                  <input id="dk-ref" type="text" className="dk-input" value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder="e.g. HR/ JE/2025/110" required />
                </div>
                <div>
                  <label htmlFor="dk-name" style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#334155", marginBottom: 6 }}>Applicant Last Name or Full Name</label>
                  <input id="dk-name" type="text" className="dk-input" value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="e.g. Gurjeet Singh" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="dk-btn">{loading ? "Tracking..." : "Track E-Visa / Check Application Status"}</button>
            </form>
          </section>

          {errorMsg && (
            <div style={{ background: "#fef2f2", border: "1px solid #f87171", color: "#991b1b", padding: "16px 20px", borderRadius: 8, maxWidth: 900, margin: "16px 0" }}>
              <strong>Notification:</strong> {errorMsg}
            </div>
          )}
        </div>

        {record && (
          <section className="dk-result">
            <div className="dk-no-print" style={{ background: "#0f172a", color: "#fff", padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Official Verification Result</div>
              <div style={{ background: "#16a34a", color: "#fff", fontWeight: 800, fontSize: 13, padding: "6px 14px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 6, textTransform: "uppercase" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/denmark/check-badge.svg" alt="" style={{ width: 16, filter: "brightness(0) invert(1)" }} />
                Status: {status}
              </div>
            </div>

            <div style={{ padding: 24 }}>
              <div className="dk-no-print" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                {([
                  ["Candidate Name", fullName],
                  ["Reference Number", refNo],
                  ["File Number", fileNo],
                  ["Employer Name", employer],
                  ["Date Approved", dateApproved],
                  ["Validity / Expired Date", expiredDate],
                  ["Appointed Law Firm", lawFirm],
                  ["Visa Category", "Denmark Skilled Work Permit / Approval Letter"],
                ] as [string, string][])
                  .filter(([, v]) => hasValue(v))
                  .map(([l, v]) => (
                    <div key={l} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "12px 14px" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>{l}</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{v}</div>
                    </div>
                  ))}
              </div>

              <div className="dk-doc-scroll">
                <div className="dk-no-print" style={{ textAlign: "center", marginBottom: 14 }}>
                  <button type="button" onClick={() => window.print()} style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 6, padding: "10px 22px", fontWeight: 700, cursor: "pointer" }}>
                    🖨 Print Official Permit Document
                  </button>
                </div>
                <div className="dk-permit">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/denmark/denmark-bg.png" alt="Denmark Permit Background" style={{ width: "100%", height: "100%", display: "block" }} />
                  <div className="dk-overlay" style={{ top: 232, left: 295, width: 440, color: "#0260b9", fontSize: 13.5, fontWeight: 700, padding: "2px 6px" }}>
                    <div><span style={{ display: "inline-block", minWidth: 108 }}>Ref No:</span> {refNo}</div>
                    <div><span style={{ display: "inline-block", minWidth: 108 }}>File No:</span> {fileNo}</div>
                    <div><span style={{ display: "inline-block", minWidth: 108 }}>Date Approved:</span> {dateApproved}</div>
                    <div style={{ display: "flex", alignItems: "flex-start" }}>
                      <span style={{ display: "inline-block", minWidth: 108, flexShrink: 0 }}>Expired Date:</span>
                      <span>{expFormatted}</span>
                    </div>
                  </div>
                  <div className="dk-overlay" style={{ top: 400, left: 103, width: 588, fontSize: 14.5, fontWeight: 900, padding: "1px 4px" }}>
                    Dear {fullName.toUpperCase()},
                  </div>
                  <div className="dk-overlay" style={{ top: 426, left: 103, width: 588, fontSize: 12.2, lineHeight: 1.44, textAlign: "justify", padding: "2px 4px" }}>
                    <p style={{ marginBottom: 11 }}>
                      In reference to your application submitted by your employer, <strong><em>{employer}</em></strong>, through their appointed immigration law firm, <strong><em>{lawFirm}</em></strong>, the Denmark Immigration Service, Home Office, Copenhagen, has officially approved your file to be processed with special priority and faster clearance due to official backing. The approval reference code has been forwarded to the Royal Denmark Embassy in {embassy}, for further action.
                    </p>
                    <p style={{ marginBottom: 11 }}>
                      This measure is intended to ensure your documents are processed quickly and without risk of refusal. To support this, your employer has submitted all required documentation, including their valid employment license, enabling your file to be placed under diplomatic processing.
                    </p>
                    <p>
                      Furthermore, a qualified Immigration expertise, registered under the Denmark Immigration and Service in our Home Office, has been officially appointed to manage your visa and work permit application. This expertise will oversee, guide, and represent your case with the Denmark Embassy in {embassy}, with full authorization and attestation from your employer.
                    </p>
                  </div>
                  <div className="dk-overlay" style={{ top: 686, left: 103, width: 588, fontSize: 12.2, lineHeight: 1.5, padding: "2px 4px" }}>
                    <div style={{ display: "flex", gap: 12 }}><span style={{ minWidth: 52, fontWeight: 700 }}>Name:</span><span>{attacheName}</span></div>
                    <div style={{ display: "flex", gap: 12 }}><span style={{ minWidth: 52, fontWeight: 700 }}>E-mail:</span><span>Email: {attacheEmail} Danish High Commission.</span></div>
                  </div>
                  <div className="dk-overlay" style={{ top: 852, left: 103, width: 250, fontSize: 12.2, padding: "1px 4px" }}>
                    <div style={{ fontWeight: 900 }}>{officerName}</div>
                    <div style={{ fontWeight: 700 }}>{officerTitle}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="dk-footer">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginBottom: 20, fontWeight: 600 }}>
            <span>About VFS Global</span><span>Contact us</span><span>Refund Policy</span><span>Disclaimer</span><span>Terms &amp; Conditions</span><span>Cookie Policy</span><span>Privacy Policy</span>
          </div>
          <div style={{ color: "#94a3b8", fontSize: 12.5, borderTop: "1px solid #334155", paddingTop: 18 }}>
            © 2026 VFS Global Group. All Rights Reserved. ISO 23026 compliant.
          </div>
        </div>
      </footer>

      {showCookie && (
        <div className="dk-cookie">
          <p style={{ margin: "0 0 12px" }}>By clicking “Accept All Cookies”, you agree to the storing of cookies on your device to enhance site navigation and analyze site usage.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setShowCookie(false)} style={{ background: "#fff", border: "1px solid #16a34a", color: "#16a34a", padding: "6px 12px", borderRadius: 4, fontWeight: 700, fontSize: 11.5, cursor: "pointer" }}>Cookies Settings</button>
            <button type="button" onClick={() => setShowCookie(false)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "6px 12px", borderRadius: 4, fontWeight: 700, fontSize: 11.5, cursor: "pointer" }}>Accept Only Necessary</button>
            <button type="button" onClick={() => setShowCookie(false)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "6px 14px", borderRadius: 4, fontWeight: 700, fontSize: 11.5, cursor: "pointer" }}>Accept All Cookies</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DenmarkVerify({ categorySlug = "denmark-permit" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <DenmarkVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
