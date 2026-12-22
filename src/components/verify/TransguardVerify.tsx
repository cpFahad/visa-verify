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

function TransguardVerifyInner({ categorySlug = "transguard" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setSearched(true);
    setRecord(null);
    setErrorMsg("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMsg("No Transguard offer letter found matching the provided Passport or Reference Number.");
      }
    } catch {
      setErrorMsg("Database error while verifying offer letter.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q =
      searchParams.get("passport_number") ||
      searchParams.get("passport") ||
      searchParams.get("ref_no") ||
      searchParams.get("ref") ||
      searchParams.get("q") ||
      searchParams.get("search") ||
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

  const name = record ? getExtra(record, "name") || record.fullName || "-" : "";
  const refNo = record ? getExtra(record, "ref_no") || record.refNumber || record.visaNumber || "-" : "";
  const jobRole = record ? getExtra(record, "job_role", "position") || record.visaType || "-" : "";
  const basicSalary = record ? getExtra(record, "basic_salary") || "-" : "";
  const housing = record ? getExtra(record, "housing") || "Company Provided" : "";
  const transport = record ? getExtra(record, "transport") || "Company Provided" : "";
  const otherAllowance = record ? getExtra(record, "other_allowance") || "-" : "";
  const totalSalary = record ? getExtra(record, "total_salary") || "-" : "";
  const contractVal = record ? getExtra(record, "contract_validity") || "(2) years" : "";
  const workingHours = record ? getExtra(record, "working_hours") || "Nine (9) hours exclusive of one (1) hour break" : "";
  const probation = record ? getExtra(record, "probation_period") || "Six (6) months" : "";
  const sigName = record ? getExtra(record, "signatory_name") || "Human Resources Director" : "";
  const sigTitle = record ? getExtra(record, "signatory_title") || "Transguard Group LLC" : "";

  return (
    <div className="tg-root">
      <style>{`
        .tg-root { font-family: 'Montserrat', Arial, sans-serif; background: #cbd5e1; color: #1e293b; min-height: 100vh; display: flex; flex-direction: column; }
        .tg-header { background: #111827; color: #fff; padding: 14px 24px; }
        .tg-hin { max-width: 1120px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
        .tg-hin img { height: 42px; }
        .tg-main { flex: 1; padding: 28px 16px 56px; }
        .tg-search { max-width: 780px; margin: 0 auto 24px; background: #fff; border-radius: 10px; padding: 26px 28px; box-shadow: 0 4px 20px rgba(0,0,0,.08); }
        .tg-form { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
        .tg-form input { flex: 1; min-width: 220px; padding: 12px 16px; border: 1.5px solid #cbd5e1; border-radius: 6px; font-size: 14px; }
        .tg-form button { padding: 12px 24px; background: #dc2626; color: #fff; border: none; border-radius: 6px; font-size: 13.5px; font-weight: 800; cursor: pointer; text-transform: uppercase; }
        .tg-banner { max-width: 210mm; margin: 0 auto 18px; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 14px 20px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-weight: 700; }
        .tg-pscroll { overflow-x: auto; }
        .tg-page { width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; padding: 16mm 18mm; box-shadow: 0 6px 24px rgba(0,0,0,.12); font-size: 13px; line-height: 1.55; }
        .tg-tbl { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
        .tg-tbl th, .tg-tbl td { border: 1px solid #cbd5e1; padding: 9px 12px; text-align: left; }
        .tg-tbl th { background: #f8fafc; width: 38%; }
        .tg-footer { background: #111827; color: #94a3b8; padding: 18px; text-align: center; font-size: 12.5px; margin-top: auto; }
        @media print { .tg-header, .tg-search, .tg-banner, .tg-footer { display: none !important; } .tg-main { padding: 0; } .tg-page { box-shadow: none; margin: 0; } }
      `}</style>

      <header className="tg-header">
        <div className="tg-hin">
          <img src="/images/transguard/logo.png" alt="Transguard Group" />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#f87171", textTransform: "uppercase" }}>
            Offer Letter Verification
          </span>
        </div>
      </header>

      <main className="tg-main">
        <div className="tg-search">
          <h1 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>
            Verify Candidate Offer Letter
          </h1>
          <p style={{ fontSize: 13, color: "#64748b" }}>
            Enter Passport Number or Reference Number to verify a Transguard Group offer letter.
          </p>
          <form className="tg-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Passport Number or Offer Reference No."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify"}
            </button>
          </form>
          {searched && !loading && errorMsg && (
            <div style={{ marginTop: 14, background: "#fef2f2", border: "1px solid #fca5a5", color: "#991b1b", padding: 12, borderRadius: 6, fontSize: 13.5, fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}
        </div>

        {record && (
          <>
            <div className="tg-banner">
              <span>&#10004; Verified Offer Letter &mdash; Ref: {refNo}</span>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ background: "#1e3a8a", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}
              >
                Print / Save PDF
              </button>
            </div>
            <div className="tg-pscroll">
              <div className="tg-page">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #dc2626", paddingBottom: 14, marginBottom: 20 }}>
                  <img src="/images/transguard/logo.png" alt="Transguard" style={{ height: 48 }} />
                  <img src="/images/transguard/iso.png" alt="ISO Certified" style={{ height: 42 }} />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
                  <div><strong>Ref:</strong> {refNo}</div>
                  <div><strong>Date:</strong> {record.issueDate || "-"}</div>
                </div>

                <h2 style={{ fontSize: 16, fontWeight: 800, textDecoration: "underline", marginBottom: 12 }}>
                  OFFER OF EMPLOYMENT
                </h2>

                <p style={{ marginBottom: 12 }}>
                  Dear <strong>{name}</strong>,
                </p>
                <p style={{ marginBottom: 14 }}>
                  We are pleased to offer you the position of <strong>{jobRole}</strong> with
                  Transguard Group LLC under the following terms and conditions:
                </p>

                <table className="tg-tbl">
                  <tbody>
                    {([
                      ["Candidate Name", name],
                      ["Passport Number", record.passportNumber],
                      ["Nationality", record.nationality],
                      ["Position / Job Role", jobRole],
                      ["Basic Salary", basicSalary],
                      ["Housing", housing],
                      ["Transportation", transport],
                      ["Other Allowance", otherAllowance],
                      ["Total Monthly Package", totalSalary],
                      ["Contract Validity", contractVal],
                      ["Working Hours", workingHours],
                      ["Probation Period", probation],
                    ] as [string, string | undefined][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <tr key={lbl}>
                          <th>{lbl}</th>
                          <td>{lbl === "Total Monthly Package" ? <strong>{val}</strong> : val}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 42 }}>
                  <div>
                    <img src="/images/transguard/signature.png" alt="Signature" style={{ height: 48, marginBottom: 6 }} />
                    <div style={{ fontWeight: 800 }}>{sigName}</div>
                    <div style={{ fontSize: 12, color: "#475569" }}>{sigTitle}</div>
                  </div>
                  <img src="/images/transguard/seal_transparent.png" alt="Company Seal" style={{ height: 96 }} />
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="tg-footer">&copy; {new Date().getFullYear()} Transguard Group LLC. All Rights Reserved.</footer>
    </div>
  );
}

export function TransguardVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <TransguardVerifyInner {...props} />
    </Suspense>
  );
}
