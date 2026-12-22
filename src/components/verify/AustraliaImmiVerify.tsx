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
  applicantImage?: { url?: string };
  extraData?: Record<string, unknown>;
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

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

function fmtDate(val?: string, numeric = false): string {
  const s = (val || "").trim();
  if (!s) return "—";
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    if (numeric) return `${m[3]}-${m[2]}-${m[1]}`;
    const mon = MONTHS[Number(m[2]) - 1];
    return mon ? `${m[3]} ${mon} ${m[1]}` : s;
  }
  return s;
}

function AustraliaImmiVerifyInner({ categorySlug = "australia-2" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"index" | "result">("index");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string }) {
    setView("result");
    setLoading(true);
    setSearched(true);
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (res.ok && data.ok && data.record) {
        setRecord(data.record);
      }
    } catch {
      setRecord(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const q = (
      searchParams.get("passport") ||
      searchParams.get("q") ||
      searchParams.get("vln") ||
      searchParams.get("app_no") ||
      ""
    ).trim();
    if (id || q) {
      setQuery(q);
      runSearch({ id, q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("index");
    setSearched(false);
    setRecord(null);
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    runSearch({ q });
  }

  const name = record ? pick(record, ["fullName"], ["name"]).toUpperCase() : "";
  const passport = record ? pick(record, ["passportNumber"], ["passport_number"]).toUpperCase() : "";
  const applicationNo = record ? pick(record, ["refNumber"], ["application_no"]) : "";
  const idNo = record ? pick(record, [], ["id_no"]) : "";
  const givenName = record ? pick(record, [], ["given_name"]) : "";
  const familyName = record ? pick(record, [], ["family_name"]) : "";
  const dob = record ? fmtDate(pick(record, [], ["date_of_birth"])) : "—";
  const sex = record ? pick(record, [], ["sex"]) : "";
  const countryBirth = record ? pick(record, [], ["country_of_birth"]) : "";
  const countryCitizen = record ? pick(record, ["nationality"], ["country_of_citizenship"]) : "";
  const travelDocNo = record ? pick(record, [], ["travel_doc_no"]) : "";
  const employer = record ? pick(record, [], ["employer"]) : "";
  const empLocation = record ? pick(record, [], ["employment_location"]) : "";
  const occupation = record ? pick(record, [], ["occupation"]) : "";
  const salary = record ? pick(record, [], ["australia_salary"]) : "";
  const issueDate = record ? fmtDate(pick(record, ["issueDate"], ["issue_date"]), true) : "—";
  const expiryDate = record ? fmtDate(pick(record, ["expireDate"], ["expiry_date"]), true) : "—";
  const status = record ? pick(record, ["status"], ["status"]) || "Active" : "";
  const visaType = record ? pick(record, ["visaType"], ["visa_type"]) || "WORK PERMIT" : "";
  const remarks = record ? pick(record, [], ["remarks_observation"]) : "";
  const photoUrl = record?.applicantImage?.url || "";

  return (
    <div className="aiwp-root">
      <style>{`
        .aiwp-root { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; background: #f1f5f9; color: #0f172a; line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
        .aiwp-root * { box-sizing: border-box; }
        .aiwp-header { background: #002b49; color: #fff; padding: 16px 8%; display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid #f59e0b; flex-wrap: wrap; gap: 10px; }
        .aiwp-header-title { font-size: 18px; font-weight: bold; letter-spacing: 0.3px; }
        .aiwp-header-sub { font-size: 12px; color: #94a3b8; }
        .aiwp-nav a { color: #e2e8f0; text-decoration: none; font-size: 14px; font-weight: 600; margin-left: 20px; cursor: pointer; }
        .aiwp-nav a:hover { color: #f59e0b; }
        .aiwp-index-wrap { max-width: 750px; width: 100%; margin: 50px auto; padding: 0 20px; flex: 1; }
        .aiwp-card { background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 36px 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.06); }
        .aiwp-card h1 { font-size: 22px; font-weight: bold; color: #002b49; margin: 0 0 8px 0; }
        .aiwp-card-desc { font-size: 14px; color: #64748b; margin: 0 0 24px 0; line-height: 1.5; }
        .aiwp-label { display: block; font-size: 13.5px; font-weight: 700; color: #334155; margin-bottom: 8px; }
        .aiwp-input { width: 100%; padding: 13px 16px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 15px; outline: none; color: #000; background: #fff; }
        .aiwp-input:focus { border-color: #002b49; }
        .aiwp-btn { background: #002b49; color: #fff; border: none; padding: 13px 28px; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; width: 100%; margin-top: 20px; }
        .aiwp-btn:hover { background: #001e34; }
        .aiwp-info-box { margin-top: 24px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; padding: 14px 18px; border-radius: 8px; font-size: 13.5px; }
        .aiwp-search-bar { background: #fff; border-bottom: 1px solid #cbd5e1; padding: 20px 8%; }
        .aiwp-search-form { max-width: 750px; margin: 0 auto; display: flex; gap: 10px; }
        .aiwp-btn-search { background: #002b49; color: #fff; border: none; padding: 12px 24px; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .aiwp-btn-search:hover { background: #001e34; }
        .aiwp-container { max-width: 850px; margin: 30px auto 50px; padding: 0 20px; flex: 1; width: 100%; }
        .aiwp-customer-card { background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.06); }
        .aiwp-card-header { background: #dcfce7; color: #15803d; border-bottom: 1px solid #bbf7d0; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
        .aiwp-card-header-title { font-weight: 800; font-size: 15px; display: flex; align-items: center; gap: 8px; }
        .aiwp-card-header-gov { font-weight: 700; font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.5px; }
        .aiwp-card-body { padding: 28px; }
        .aiwp-profile { display: flex; gap: 28px; align-items: flex-start; margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px dashed #e2e8f0; }
        .aiwp-photo { width: 130px; height: 155px; border-radius: 8px; border: 2px solid #cbd5e1; overflow: hidden; background: #f8fafc; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
        .aiwp-photo img { width: 100%; height: 100%; object-fit: cover; }
        .aiwp-name { font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
        .aiwp-meta { font-size: 14px; color: #64748b; margin-bottom: 12px; }
        .aiwp-pill { background: #002b49; color: #fff; padding: 4px 14px; border-radius: 20px; font-weight: 700; font-size: 12px; display: inline-block; text-transform: uppercase; }
        .aiwp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
        .aiwp-item-lbl { color: #64748b; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
        .aiwp-item-val { color: #0f172a; font-weight: 700; font-size: 14.5px; overflow-wrap: anywhere; }
        .aiwp-remarks { margin-top: 24px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 18px; border-radius: 8px; font-size: 13.5px; color: #334155; }
        .aiwp-err { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 24px; border-radius: 12px; text-align: center; font-weight: 600; font-size: 15px; }
        .aiwp-footer { background: #001a2c; color: #94a3b8; padding: 24px 8%; text-align: center; font-size: 13px; margin-top: auto; }
        @media (max-width: 650px) {
          .aiwp-profile { flex-direction: column; align-items: center; text-align: center; }
          .aiwp-grid { grid-template-columns: 1fr; }
          .aiwp-search-form { flex-direction: column; }
          .aiwp-nav a { margin-left: 0; margin-right: 16px; }
        }
      `}</style>

      <header className="aiwp-header">
        <div>
          <div className="aiwp-header-title">Australian Government</div>
          <div className="aiwp-header-sub">Department of Home Affairs — Visa Verification Portal</div>
        </div>
        <nav className="aiwp-nav">
          <a href="#home" onClick={resetHome}>Home</a>
          <a href="#check" onClick={(e) => { e.preventDefault(); setView("result"); }}>Check Status</a>
        </nav>
      </header>

      {view === "index" ? (
        <div className="aiwp-index-wrap">
          <div className="aiwp-card">
            <h1>Work Permit &amp; Visa Verification</h1>
            <p className="aiwp-card-desc">
              Enter your Passport Number, Application Number, or ID Number below to verify your Australia Work Permit (IMM 1484) status.
            </p>
            <form onSubmit={handleSubmit}>
              <label className="aiwp-label" htmlFor="aiwp-kw">Passport Number / Application No / ID No</label>
              <input id="aiwp-kw" type="text" className="aiwp-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. A12345678 or V26999" required />
              <button type="submit" className="aiwp-btn">Verify Work Permit →</button>
            </form>
            <div className="aiwp-info-box">
              <strong>Notice:</strong> Official visa verification records are synchronized directly with the Department of Home Affairs Australia database.
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="aiwp-search-bar">
            <form onSubmit={handleSubmit} className="aiwp-search-form">
              <input type="text" className="aiwp-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter Passport Number, Application No, or ID No..." required />
              <button type="submit" className="aiwp-btn-search">Verify</button>
            </form>
          </div>

          <div className="aiwp-container">
            {loading ? (
              <div className="aiwp-card" style={{ textAlign: "center", fontWeight: 700 }}>Verifying Australia Work Permit record...</div>
            ) : searched && record ? (
              <div className="aiwp-customer-card">
                <div className="aiwp-card-header">
                  <div className="aiwp-card-header-title"><span>✔</span> VERIFIED WORK PERMIT &amp; VISA RECORD</div>
                  <div className="aiwp-card-header-gov">DEPARTMENT OF HOME AFFAIRS</div>
                </div>
                <div className="aiwp-card-body">
                  <div className="aiwp-profile">
                    <div className="aiwp-photo">
                      {photoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={photoUrl} alt="Applicant Photo" />
                      ) : (
                        <div style={{ fontSize: 40, color: "#94a3b8" }}>👨</div>
                      )}
                    </div>
                    <div>
                      <div className="aiwp-name">{name || "—"}</div>
                      <div className="aiwp-meta">
                        Passport No: <strong>{passport || "—"}</strong> • Application No: <strong>{applicationNo || "—"}</strong>
                      </div>
                      <span className="aiwp-pill">{visaType}</span>
                    </div>
                  </div>
                  <div className="aiwp-grid">
                    {([
                      ["Full Name", name],
                      ["Passport Number", passport],
                      ["Application Number", applicationNo],
                      ["ID Number", idNo],
                      ["Given Name(s)", givenName],
                      ["Family Name", familyName],
                      ["Date of Birth", dob],
                      ["Sex / Gender", sex],
                      ["Country of Birth", countryBirth],
                      ["Country of Citizenship", countryCitizen],
                      ["Travel Document No", travelDocNo],
                      ["Employer Name", employer],
                      ["Employment Location", empLocation],
                      ["Occupation / Profession", occupation],
                      ["Australia Salary", salary],
                      ["Date Issued", issueDate],
                      ["Expiry Date", expiryDate],
                    ] as [string, string][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <div key={lbl}>
                          <div className="aiwp-item-lbl">{lbl}</div>
                          <div className="aiwp-item-val">{val}</div>
                        </div>
                      ))}
                    <div>
                      <div className="aiwp-item-lbl">Status</div>
                      <div className="aiwp-item-val" style={{ color: "#15803d" }}>{status}</div>
                    </div>
                  </div>
                  {remarks && (
                    <div className="aiwp-remarks">
                      <strong>Remarks / Observations:</strong> {remarks}
                    </div>
                  )}
                </div>
              </div>
            ) : searched ? (
              <div className="aiwp-err">
                ⚠ No Australia Work Permit record found matching &quot;{query}&quot;. Please check your Passport Number or Application Reference Number.
              </div>
            ) : null}
          </div>
        </>
      )}

      <footer className="aiwp-footer">
        &copy; 2026 Commonwealth of Australia — Department of Home Affairs. All rights reserved.
      </footer>
    </div>
  );
}

export function AustraliaImmiVerify({ categorySlug = "australia-2" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <AustraliaImmiVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
