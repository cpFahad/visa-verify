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

function SerbiaEvisaVerifyInner({
  categorySlug = "serbia-evisa",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
    setSearched(true);
    setErrorMsg("");
    setRecord(null);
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
        setErrorMsg("No matching record found for the provided passport and eVisa ID.");
      }
    } catch {
      setErrorMsg("Database error. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport") || "";
    const ev = searchParams.get("evisa") || "";
    const kw = searchParams.get("keyword") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (p && ev) {
      setKeyword(p);
      void runSearch({ passport: p, q: ev });
    } else if (p || ev || kw) {
      setKeyword(p || ev || kw);
      void runSearch({ q: p || ev || kw });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    void runSearch({ q: keyword.trim() });
  };

  const fullName = record ? record.fullName || "" : "";
  const parts = fullName.trim().split(/\s+/);
  const surname = record ? getExtra(record, "surname") || parts[0] || "—" : "—";
  const givenName = record ? getExtra(record, "name", "givenName") || parts.slice(1).join(" ") || "—" : "—";
  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const category = record ? (getExtra(record, "category") || record.visaType || "").toUpperCase() : "";
  const entriesRaw = record ? getExtra(record, "numberOfEntries", "entries").toUpperCase() : "";
  const entriesDisplay =
    entriesRaw === "MULTIPLE" || entriesRaw === "MULTIPLES"
      ? "МУЛТИПЛЕ / MULTIPLES"
      : entriesRaw === "SINGLE"
      ? "ЈЕДИНИЧНО / SINGLE"
      : entriesRaw || "—";
  const mrz1 = record ? getExtra(record, "mrzLine1", "mrz1") : "";
  const mrz2 = record ? getExtra(record, "mrzLine2", "mrz2") : "";

  return (
    <div className="sev-root">
      <style>{`
        .sev-root { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f0f4fa; color: #1b2a45; min-height: 100vh; display: flex; flex-direction: column; }
        .sev-nav { background: #1b2a45; color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .sev-brand { display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 16px; }
        .sev-brand img { height: 42px; width: auto; }
        .sev-wrap { flex: 1; padding: 32px 18px; max-width: 900px; margin: 0 auto; width: 100%; }
        .sev-search { background: #fff; border-radius: 12px; padding: 32px; box-shadow: 0 2px 12px rgba(0,0,0,.08); margin-bottom: 24px; }
        .sev-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
        .sev-row input { flex: 1; min-width: 220px; border: 1.5px solid #d1d5db; border-radius: 8px; padding: 12px 14px; font-size: 15px; outline: none; }
        .sev-row button { background: #c0392b; color: #fff; border: none; border-radius: 8px; padding: 12px 24px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .sev-err { background: #fef2f2; border: 1px solid #fca5a5; color: #b91c1c; border-radius: 8px; padding: 14px 18px; margin-bottom: 18px; font-size: 14.5px; }
        .sev-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,.07); }
        .sev-titlebar { text-align: center; padding: 12px 16px; border-bottom: 1px solid #e5e7eb; }
        .sev-body { padding: 18px 24px 24px; }
        .sev-sec { font-size: 12px; font-weight: 800; color: #1e3a8a; border-bottom: 2px solid #e5e7eb; padding-bottom: 4px; margin: 16px 0 10px; }
        .sev-frow { display: flex; justify-content: space-between; gap: 14px; padding: 7px 0; border-bottom: 1px dashed #f1f5f9; font-size: 13.5px; }
        .sev-flbl { color: #64748b; }
        .sev-fval { font-weight: 700; color: #0f172a; text-align: right; }
        .sev-approw { display: flex; gap: 18px; align-items: flex-start; flex-wrap: wrap; }
        .sev-appfields { flex: 1; min-width: 240px; }
        .sev-photo { width: 120px; height: 150px; border: 1px solid #cbd5e1; border-radius: 6px; object-fit: cover; background: #f1f5f9; }
        .sev-mrz { font-family: "Courier New", monospace; background: #f8fafc; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 13.5px; font-weight: 700; letter-spacing: 1px; word-break: break-all; }
        .sev-footer { background: #1b2a45; color: #cbd5e1; padding: 18px; text-align: center; font-size: 12.5px; margin-top: auto; }
        @media print { .sev-nav, .sev-acts, .sev-footer { display: none !important; } .sev-root { background: #fff; } .sev-card { box-shadow: none; } }
      `}</style>

      <header className="sev-nav">
        <div className="sev-brand">
          <img src="/images/serbia/logo.png" alt="Serbia Logo" />
          <span>Republic of Serbia &mdash; eVisa Portal</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setRecord(null);
            setSearched(false);
          }}
          style={{ background: "#c0392b", color: "#fff", border: "none", padding: "7px 14px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}
        >
          Check Status
        </button>
      </header>

      <div className="sev-wrap">
        {!record ? (
          <div className="sev-search">
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Verify eVisa Status</h1>
            <p style={{ color: "#6b7280", fontSize: 14 }}>
              Enter your passport number or eVisa ID to verify the status of your Serbia eVisa.
            </p>
            {searched && !loading && errorMsg && (
              <div className="sev-err" style={{ marginTop: 14 }}>{errorMsg}</div>
            )}
            <form className="sev-row" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Passport number or eVisa ID"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Verifying..." : "Verify"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="sev-acts" style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => {
                  setRecord(null);
                  setSearched(false);
                }}
                style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", fontWeight: 700, cursor: "pointer" }}
              >
                &larr; New Search
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: "#1b2a45", color: "#fff", fontWeight: 700, cursor: "pointer" }}
              >
                Print / Save PDF
              </button>
            </div>
            <div className="sev-card">
              <img src="/images/serbia/top.png" alt="Serbia eVisa Header" style={{ width: "100%", display: "block" }} />
              <div className="sev-titlebar">
                <div style={{ fontWeight: 800, fontSize: 14 }}>ОБАВЕШТЕЊЕ О ДОДАВАЊУ Е-ВИЗЕ</div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>NOTIFICATION OF GRANTING AN E-VISA</div>
              </div>
              <div className="sev-body">
                <div className="sev-sec">Детали апликације / Application Details</div>
                {hasValue(getExtra(record, "applicationId", "application_id")) && (
                  <div className="sev-frow">
                    <span className="sev-flbl">ИД апликације / Application ID</span>
                    <span className="sev-fval">{getExtra(record, "applicationId", "application_id")}</span>
                  </div>
                )}
                {hasValue(getExtra(record, "dateOfApplication")) && (
                  <div className="sev-frow">
                    <span className="sev-flbl">Датум подношења захтева / Date of Application</span>
                    <span className="sev-fval">{getExtra(record, "dateOfApplication")}</span>
                  </div>
                )}

                <div className="sev-sec">Лични подаци / Personal Details</div>
                <div className="sev-approw">
                  <div className="sev-appfields">
                    {hasValue(surname) && <div className="sev-frow"><span className="sev-flbl">Презиме / Surname</span><span className="sev-fval">{surname.toUpperCase()}</span></div>}
                    {hasValue(givenName) && <div className="sev-frow"><span className="sev-flbl">Ime / Given Name(s)</span><span className="sev-fval">{givenName.toUpperCase()}</span></div>}
                    {hasValue(getExtra(record, "birthday", "dob")) && <div className="sev-frow"><span className="sev-flbl">Датум рођења / Date of Birth</span><span className="sev-fval">{getExtra(record, "birthday", "dob")}</span></div>}
                    {hasValue(getExtra(record, "gender", "sex")) && <div className="sev-frow"><span className="sev-flbl">Сек / Sex</span><span className="sev-fval">{getExtra(record, "gender", "sex")}</span></div>}
                    {hasValue(record.nationality) && <div className="sev-frow"><span className="sev-flbl">националност / Nationality</span><span className="sev-fval">{(record.nationality || "").toUpperCase()}</span></div>}
                    {hasValue(record.passportNumber) && <div className="sev-frow"><span className="sev-flbl">Број путне исправе / Travel Document Number</span><span className="sev-fval">{(record.passportNumber || "").toUpperCase()}</span></div>}
                  </div>
                  {photoUrl ? (
                    <img src={photoUrl} className="sev-photo" alt="Applicant" />
                  ) : (
                    <div className="sev-photo" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 12 }}>
                      No Photo
                    </div>
                  )}
                </div>

                <div className="sev-sec">Детали о е-визу / E-Visa Details</div>
                {(hasValue(record.issueDate) || hasValue(record.expireDate)) && (
                  <div className="sev-frow"><span className="sev-flbl">Важење е-визе / E-Visa Validity</span><span className="sev-fval">{record.issueDate || ""}{record.issueDate && record.expireDate ? " — " : ""}{record.expireDate || ""}</span></div>
                )}
                {hasValue(getExtra(record, "durationDays", "duration")) && <div className="sev-frow"><span className="sev-flbl">Трајање боравка (дана) / Duration of Stay</span><span className="sev-fval">{getExtra(record, "durationDays", "duration")}</span></div>}
                {hasValue(entriesDisplay) && <div className="sev-frow"><span className="sev-flbl">Број уноса / Number of Entries</span><span className="sev-fval">{entriesDisplay}</span></div>}
                {hasValue(category) && <div className="sev-frow"><span className="sev-flbl">Категорија / Category</span><span className="sev-fval">{category === "WORK PERMIT" ? "ДОЗВОЛА ЗА РАД / WORK PERMIT" : category}</span></div>}
                {hasValue(record.refNumber) && <div className="sev-frow"><span className="sev-flbl">Број одлуке / Decision Number</span><span className="sev-fval">{record.refNumber}</span></div>}
                {hasValue(getExtra(record, "decisionDate")) && <div className="sev-frow"><span className="sev-flbl">Датум одлуке / Decision Date</span><span className="sev-fval">{getExtra(record, "decisionDate")}</span></div>}
                {hasValue(record.visaNumber) && <div className="sev-frow"><span className="sev-flbl">Е-виза ИД / E-Visa ID</span><span className="sev-fval">{record.visaNumber}</span></div>}
                {hasValue(getExtra(record, "verificationCode")) && <div className="sev-frow"><span className="sev-flbl">Код за верификацију / Verification Code</span><span className="sev-fval">{getExtra(record, "verificationCode")}</span></div>}

                {(mrz1 || mrz2) && (
                  <>
                    <div className="sev-sec">Machine Readable Zone (MRZ)</div>
                    <div className="sev-mrz">
                      {mrz1 && <div>{mrz1}</div>}
                      {mrz2 && <div>{mrz2}</div>}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <footer className="sev-footer">
        &copy; {new Date().getFullYear()} Republic of Serbia &mdash; Electronic Visa Verification Portal
      </footer>
    </div>
  );
}

export function SerbiaEvisaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <SerbiaEvisaVerifyInner {...props} />
    </Suspense>
  );
}
