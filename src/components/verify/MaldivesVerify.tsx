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

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const mon = d.toLocaleDateString("en-GB", { month: "short" });
  return `${d.getDate()}-${mon}-${d.getFullYear()}`;
}

function MaldivesVerifyInner({ categorySlug = "maldives" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [namePass, setNamePass] = useState("");
  const [permitNo, setPermitNo] = useState("");
  const [showFullPermit, setShowFullPermit] = useState(false);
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
        setErrorMessage("No Maldives work permit record matched the provided information.");
      }
    } catch {
      setErrorMessage("Database error while verifying work permit.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("name_pass") || searchParams.get("keyword") || searchParams.get("q") || "";
    const wp = searchParams.get("permit_no") || "";
    if (id) void runSearch({ id });
    else if (p || wp) {
      if (p) setNamePass(p);
      if (wp) setPermitNo(wp);
      void runSearch({ q: wp || p });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = permitNo.trim() || namePass.trim();
    if (!q) {
      setErrorMessage("Please provide work permit number and/or name/passport number.");
      return;
    }
    void runSearch({ q });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const entryPassNo = record ? record.visaNumber || getExtra(record, "permit_no") : "";
  const employer = record ? getExtra(record, "employer", "company_name") : "";
  const employerReg = record ? getExtra(record, "employer_reg_number") : "";
  const occupation = record ? getExtra(record, "occupation", "position") : "";
  const workSite = record ? getExtra(record, "work_site", "workSite") : "";
  const address = record ? getExtra(record, "accommodation_address") : "";
  const salaryMvr = record ? getExtra(record, "basic_salary_mvr") : "";
  const salaryUsd = record ? getExtra(record, "basic_salary_usd") : "";
  const dob = record ? fmtDate(getExtra(record, "birthday", "dob")) : "";
  const gender = record ? getExtra(record, "gender", "sex") : "";
  const printedOn = record ? fmtDate(getExtra(record, "printed_on")) : "";
  const rawStatus = (record?.status || "").trim();
  const displayStatus =
    !rawStatus || rawStatus.toLowerCase() === "active"
      ? "Issued (Pending Arrival)"
      : rawStatus;

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/maldives?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="mv-root">
      <style>{`
        .mv-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: #fff; color: #1e293b; min-height: 100vh; display: flex; flex-direction: column; }
        .mv-top { background: #0c1d3c; color: rgba(255,255,255,.85); font-size: 13px; padding: 8px 24px; display: flex; justify-content: space-between; align-items: center; }
        .mv-hero { background: linear-gradient(170deg, #004D2E 0%, #003820 35%, #0f172a 100%); padding: 64px 24px 80px; color: #fff; }
        .mv-hin { max-width: 1180px; margin: 0 auto; }
        .mv-badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.15); padding: 7px 15px; border-radius: 999px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.4px; margin-bottom: 20px; }
        .mv-hero h1 { font-size: clamp(32px, 5vw, 54px); font-weight: 900; line-height: 1.08; margin-bottom: 16px; }
        .mv-hero h1 span { color: #34d399; }
        .mv-scard { background: #fff; border-radius: 16px; padding: 28px; box-shadow: 0 24px 60px rgba(0,0,0,.3); color: #0f172a; margin-top: 28px; }
        .mv-frow { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
        .mv-fcol { flex: 1; min-width: 220px; }
        .mv-lbl { display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #64748b; margin-bottom: 6px; }
        .mv-inp { width: 100%; height: 50px; padding: 0 16px; border-radius: 10px; border: 2px solid #e2e8f0; font-size: 15px; outline: none; }
        .mv-inp:focus { border-color: #006B3F; }
        .mv-btn { background: #006B3F; color: #fff; border: none; height: 50px; padding: 0 28px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .mv-err { margin-top: 16px; padding: 12px 16px; border-radius: 10px; background: #fff1f2; border: 1px solid #fecdd3; color: #9f1239; font-size: 14px; }
        .mv-xhead { background: #fff; padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; max-width: 500px; margin: 18px auto 0; width: 100%; border-bottom: 1px dashed #cbd5e1; }
        .mv-card { max-width: 460px; width: 100%; margin: 18px auto 34px; padding: 10px 18px; }
        .mv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 16px; margin-bottom: 20px; }
        .mv-page-scroll { overflow-x: auto; padding: 20px 12px; background: #525659; }
        .mv-page { width: 210mm; min-height: 297mm; background: #fff; padding: 14mm; margin: 0 auto; position: relative; color: #000; font-family: Arial, sans-serif; }
        .mv-border { position: absolute; inset: 10mm; border: 1px solid #000; pointer-events: none; }
        .mv-dtbl { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 14px; }
        .mv-dtbl td { border: 1px solid #ddd; padding: 8px 11px; }
        .mv-footer { background: #000; color: rgba(255,255,255,.6); padding: 18px 24px; text-align: center; font-size: 13px; margin-top: auto; }
        @media print { .mv-top, .mv-hero, .mv-xhead, .mv-card, .mv-acts, .mv-footer { display: none !important; } .mv-page-scroll { padding: 0; background: #fff; } .mv-page { margin: 0; box-shadow: none; } }
      `}</style>

      <div className="mv-top">
        <span>Republic of Maldives &mdash; Ministry of Homeland Security &amp; Technology</span>
        <span>EN</span>
      </div>

      {!record ? (
        <section className="mv-hero" style={{ flex: 1 }}>
          <div className="mv-hin">
            <div className="mv-badge">Official Work Permit Verification</div>
            <h1>
              Maldives <span>Immigration</span>
            </h1>
            <p style={{ fontSize: 17, color: "rgba(255,255,255,.78)", maxWidth: 620 }}>
              Verify official Maldives Work Permit Entry Pass records quickly and securely.
            </p>
            <div className="mv-scard">
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
                Check Maldives work permit status
              </h3>
              <p style={{ fontSize: 14, color: "#64748b", marginBottom: 18 }}>
                Please provide below details to verify work permit
              </p>
              <form onSubmit={handleSubmit}>
                <div className="mv-frow">
                  <div className="mv-fcol">
                    <label className="mv-lbl" htmlFor="mv-np">Name or Passport Number</label>
                    <input
                      id="mv-np"
                      className="mv-inp"
                      placeholder="Employee name or passport number"
                      value={namePass}
                      onChange={(e) => setNamePass(e.target.value)}
                    />
                  </div>
                  <div className="mv-fcol">
                    <label className="mv-lbl" htmlFor="mv-wp">Work Permit Number</label>
                    <input
                      id="mv-wp"
                      className="mv-inp"
                      placeholder="Work Permit Number (e.g. WP00000000)"
                      value={permitNo}
                      onChange={(e) => setPermitNo(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="mv-btn" disabled={loading}>
                    {loading ? "Verifying..." : "Verify Work Permit"}
                  </button>
                </div>
              </form>
              {searched && !loading && errorMessage && <div className="mv-err">{errorMessage}</div>}
            </div>
          </div>
        </section>
      ) : (
        <main style={{ flex: 1 }}>
          <div className="mv-acts" style={{ maxWidth: 500, margin: "16px auto 0", padding: "0 16px", display: "flex", gap: 10, justifyContent: "space-between" }}>
            <button
              type="button"
              onClick={() => {
                setRecord(null);
                setShowFullPermit(false);
                setSearched(false);
              }}
              style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}
            >
              &larr; New Search
            </button>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => setShowFullPermit((v) => !v)}
                style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: "#006B3F", color: "#fff", cursor: "pointer", fontWeight: 600 }}
              >
                {showFullPermit ? "Card View" : "Full Entry Pass"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: "#1e40af", color: "#fff", cursor: "pointer", fontWeight: 600 }}
              >
                Print
              </button>
            </div>
          </div>

          <header className="mv-xhead">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                <path d="M12 18L7.5 13.5C5.5 11.5 5.5 8.3 7.5 6.3C9.5 4.3 12.7 4.3 14.7 6.3L19.2 10.8L12 18Z" fill="#10B981" />
                <path d="M22 18L26.5 13.5C28.5 11.5 31.7 11.5 33.7 13.5C35.7 15.5 35.7 18.7 33.7 20.7L29.2 25.2L22 18Z" fill="#06B6D4" />
                <path d="M18 22L13.5 26.5C11.5 28.5 8.3 28.5 6.3 26.5C4.3 24.5 4.3 21.3 6.3 19.3L10.8 14.8L18 22Z" fill="#F59E0B" />
                <path d="M18 22L22.5 26.5C24.5 28.5 27.7 28.5 29.7 26.5C31.7 24.5 31.7 21.3 29.7 19.3L25.2 14.8L18 22Z" fill="#EF4444" />
              </svg>
              <span style={{ fontSize: 25, fontWeight: 800, color: "#0f172a" }}>xpat</span>
            </div>
            <span style={{ background: "#e0f2fe", color: "#0284c7", fontSize: 13.5, fontWeight: 600, padding: "6px 16px", borderRadius: 6 }}>
              Verified
            </span>
          </header>

          <div className="mv-card">
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
              {photoUrl ? (
                <img src={photoUrl} alt="Applicant" style={{ width: 140, height: 160, borderRadius: 14, objectFit: "cover", border: "1px solid #e2e8f0" }} />
              ) : (
                <div style={{ width: 140, height: 160, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, background: "#f8fafc", border: "1px dashed #e2e8f0" }}>
                  &#128100;
                </div>
              )}
            </div>
            <h2 style={{ fontSize: 21, fontWeight: 800, textAlign: "center", textTransform: "uppercase", marginBottom: 10 }}>
              {record.fullName || "-"}
            </h2>
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              <span style={{ background: "#e0f2fe", color: "#0284c7", fontSize: 14, fontWeight: 700, padding: "7px 22px", borderRadius: 999 }}>
                {displayStatus}
              </span>
            </div>
            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 16 }} className="mv-grid">
              {hasValue(employer) && <div><div className="mv-lbl">CURRENT EMPLOYER</div><div style={{ fontWeight: 700 }}>{employer}</div></div>}
              {hasValue(occupation) && <div><div className="mv-lbl">OCCUPATION</div><div style={{ fontWeight: 700 }}>{occupation}</div></div>}
              {hasValue(record.passportNumber) && <div><div className="mv-lbl">PASSPORT NUMBER</div><div style={{ fontWeight: 700 }}>{record.passportNumber}</div></div>}
              {hasValue(entryPassNo) && <div><div className="mv-lbl">WORK PERMIT NUMBER</div><div style={{ fontWeight: 700 }}>{entryPassNo}</div></div>}
              {hasValue(fmtDate(record.issueDate || "")) && <div><div className="mv-lbl">ISSUED DATE</div><div style={{ fontWeight: 700 }}>{fmtDate(record.issueDate || "")}</div></div>}
              {hasValue(fmtDate(record.expireDate || "")) && <div><div className="mv-lbl">EXPIRY DATE</div><div style={{ fontWeight: 700, color: "#00bba7" }}>{fmtDate(record.expireDate || "")}</div></div>}
              {hasValue(workSite) && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <div className="mv-lbl">REGISTERED WORK SITE</div>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", fontWeight: 600 }}>
                    {workSite}
                  </div>
                </div>
              )}
            </div>
          </div>

          {showFullPermit && (
            <div className="mv-page-scroll">
              <div className="mv-page">
                <div className="mv-border" />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img src="/images/maldives/maldives/logo.jpg" alt="Maldives" style={{ width: 48 }} />
                    <div style={{ fontSize: 10, fontWeight: 800, lineHeight: 1.3 }}>
                      MINISTRY OF HOMELAND SECURITY AND<br />TECHNOLOGY<br />Male&apos;, Maldives
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    {qrUrl && <img src={qrUrl} alt="QR" style={{ width: 96, height: 96 }} />}
                    <div style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 700 }}>{entryPassNo}</div>
                  </div>
                </div>
                <h1 style={{ textAlign: "center", fontSize: 22, textDecoration: "underline", fontWeight: 900, margin: "18px 0 12px" }}>
                  Work Permit Entry Pass
                </h1>
                <div style={{ fontSize: 12, marginBottom: 14 }}>
                  <strong>Important: Ensure that this approval has not been cancelled nor expired</strong>
                  <p>Check via xpat.egov.mv or email to xpat@mohst.gov.mv</p>
                </div>
                <table className="mv-dtbl">
                  <tbody>
                    {([
                      ["Employee Name", record.fullName || ""],
                      ["Passport", record.passportNumber || ""],
                      ["Date of Birth", dob],
                      ["Gender", gender],
                      ["Nationality", record.nationality || ""],
                      ["Entry Pass Number", entryPassNo],
                      ["Status", rawStatus || "ACTIVE"],
                      ["Employer", employer],
                      ["Employer Registration Number", employerReg],
                      ["Occupation", occupation],
                      ["Basic Salary", `${salaryMvr}${salaryMvr && salaryUsd ? " / " : ""}${salaryUsd}`.trim()],
                      ["Work Site", workSite],
                      ["Accommodation Address", address],
                      ["Entry Pass Issued Date", fmtDate(record.issueDate || "")],
                      ["Work Permit Valid Till", fmtDate(record.expireDate || "")],
                      ["Printed On", printedOn],
                    ] as [string, string][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <tr key={lbl}>
                          <td style={{ width: 210, fontWeight: 800 }}>{lbl}</td>
                          <td style={{ fontWeight: 600 }}>{val}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 18 }}>
                  <div style={{ fontSize: 10.5, maxWidth: "65%" }}>
                    <strong>Note:</strong> Permission to enter Maldives is subject to Health Protection Agency restrictions.
                  </div>
                  <img src="/images/maldives/maldives/sill.png" alt="Official Seal" style={{ width: 115, opacity: 0.85 }} />
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      <footer className="mv-footer">
        &copy; {new Date().getFullYear()} Maldives Immigration &mdash; Ministry of Homeland Security &amp; Technology
      </footer>
    </div>
  );
}

export function MaldivesVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MaldivesVerifyInner {...props} />
    </Suspense>
  );
}
