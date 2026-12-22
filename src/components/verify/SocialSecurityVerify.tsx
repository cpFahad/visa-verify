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

function SocialSecurityVerifyInner({
  categorySlug = "social-security",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [passportNo, setPassportNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setSearched(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record);
      } else {
        setErrorMsg("No application found with the provided Passport Number.");
      }
    } catch {
      setErrorMsg("Database error. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport_no") || searchParams.get("passport") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (p) {
      setPassportNo(p);
      void runSearch({ q: p });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passportNo.trim()) return;
    void runSearch({ q: passportNo.trim() });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const status = (record?.status || "Approved").trim();
  const statusColor = ["approved", "active", "yes", "verified"].includes(status.toLowerCase())
    ? "#16a34a"
    : status.toLowerCase() === "rejected"
    ? "#dc2626"
    : "#d97706";

  return (
    <div className="ss-root">
      <style>{`
        .ss-root { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f7fa; color: #1e293b; min-height: 100vh; display: flex; flex-direction: column; }
        .ss-header { background: linear-gradient(135deg, #1a3a5c 0%, #2c5f8a 100%); color: #fff; padding: 18px 20px; box-shadow: 0 2px 10px rgba(0,0,0,.15); }
        .ss-hin { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .ss-hin img { height: 52px; width: auto; background: #fff; border-radius: 6px; padding: 4px; }
        .ss-hero { background: linear-gradient(135deg, #1a3a5c 0%, #0d2137 100%); color: #fff; padding: 48px 20px; text-align: center; }
        .ss-hero h1 { font-size: clamp(26px, 4vw, 38px); margin-bottom: 10px; }
        .ss-main { max-width: 820px; width: 100%; margin: 28px auto 48px; padding: 0 16px; flex: 1; }
        .ss-card { background: #fff; border-radius: 10px; padding: 28px; box-shadow: 0 2px 15px rgba(0,0,0,.07); }
        .ss-form { display: flex; gap: 12px; flex-wrap: wrap; }
        .ss-form input { flex: 1; min-width: 220px; padding: 12px 14px; border: 2px solid #cbd5e1; border-radius: 6px; font-size: 15px; }
        .ss-form button { padding: 12px 32px; background: linear-gradient(135deg, #1a3a5c 0%, #2c5f8a 100%); color: #fff; border: none; border-radius: 6px; font-size: 15px; font-weight: 700; cursor: pointer; }
        .ss-err { margin-top: 14px; padding: 12px 16px; border-radius: 6px; background: #fee2e2; color: #991b1b; font-weight: 600; }
        .ss-top { display: flex; gap: 18px; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; }
        .ss-photo { width: 96px; height: 118px; object-fit: cover; border: 2px solid #cbd5e1; border-radius: 6px; }
        .ss-list { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; }
        .ss-item { border-bottom: 1px dashed #e2e8f0; padding-bottom: 8px; }
        .ss-lbl { display: block; font-size: 11.5px; text-transform: uppercase; font-weight: 700; color: #64748b; }
        .ss-val { font-size: 14.5px; font-weight: 700; color: #0f172a; }
        .ss-footer { background: #1a3a5c; color: #cbd5e1; padding: 18px; text-align: center; font-size: 13px; margin-top: auto; }
        @media (max-width: 640px) { .ss-list { grid-template-columns: 1fr; } }
      `}</style>

      <header className="ss-header">
        <div className="ss-hin">
          <img src="/images/social-security/social-security.png" alt="Social Security" />
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>Social Security &mdash; Pre-Permit</div>
            <div style={{ fontSize: 12, opacity: 0.85 }}>Kare Kod Validasyonu / Track Your Application</div>
          </div>
        </div>
      </header>

      {!record && (
        <section className="ss-hero">
          <h1>Track Your Application</h1>
          <p style={{ opacity: 0.9, maxWidth: 560, margin: "0 auto" }}>
            Enter your Passport Number to validate your Social Security Pre-Permit status.
          </p>
        </section>
      )}

      <main className="ss-main">
        {!record ? (
          <div className="ss-card">
            <h2 style={{ color: "#1a3a5c", marginBottom: 16, fontSize: 20 }}>Verify Application Status</h2>
            <form className="ss-form" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Enter Passport Number"
                value={passportNo}
                onChange={(e) => setPassportNo(e.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Searching..." : "Track Status"}
              </button>
            </form>
            {searched && !loading && errorMsg && <div className="ss-err">{errorMsg}</div>}
          </div>
        ) : (
          <div className="ss-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #e2e8f0", paddingBottom: 12, marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
              <h2 style={{ color: "#0d6e60", fontSize: 20, fontWeight: 800 }}>Kare Kod Validasyonu</h2>
              <span style={{ background: statusColor, color: "#fff", padding: "5px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 700 }}>
                {status.toUpperCase()}
              </span>
            </div>
            <div className="ss-top">
              {photoUrl ? (
                <img src={photoUrl} className="ss-photo" alt="Applicant" />
              ) : (
                <div className="ss-photo" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 12 }}>
                  No Photo
                </div>
              )}
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{record.fullName || "-"}</div>
                <div style={{ color: "#475569", fontSize: 14, marginTop: 4 }}>
                  Passport: <strong>{record.passportNumber || "-"}</strong> &bull; Nationality:{" "}
                  <strong>{record.nationality || "-"}</strong>
                </div>
              </div>
            </div>

            <div className="ss-list">
              {([
                ["Application Number", record.visaNumber],
                ["Visa / Permit Type", record.visaType],
                ["Employer", getExtra(record, "employer")],
                ["Labor Dept. Reg No", getExtra(record, "laborDeptRegNo")],
                ["Date of Birth", getExtra(record, "birthday", "dob")],
                ["Sex", getExtra(record, "gender", "sex")],
                ["Police Ref Number", record.refNumber],
                ["Issue Date", record.issueDate],
                ["Validity Start", getExtra(record, "validityStartDate") || record.issueDate],
                ["Expiration Date", record.expireDate || getExtra(record, "enter_until")],
                ["Work Permit Duration", getExtra(record, "workPermitDuration")],
                ["Purpose", getExtra(record, "purpose_of_permit")],
              ] as [string, string | undefined][])
                .filter(([, val]) => hasValue(val))
                .map(([lbl, val]) => (
                  <div key={lbl} className="ss-item"><span className="ss-lbl">{lbl}</span><span className="ss-val">{val}</span></div>
                ))}
            </div>

            <div style={{ marginTop: 22, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => {
                  setRecord(null);
                  setSearched(false);
                }}
                style={{ padding: "9px 18px", border: "1px solid #cbd5e1", background: "#fff", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}
              >
                New Search
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ padding: "9px 18px", border: "none", background: "#1a3a5c", color: "#fff", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}
              >
                Print
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="ss-footer">&copy; {new Date().getFullYear()} Social Security Pre-Permit Verification Portal</footer>
    </div>
  );
}

export function SocialSecurityVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <SocialSecurityVerifyInner {...props} />
    </Suspense>
  );
}
