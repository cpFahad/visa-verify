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

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}.${d.getFullYear()}`;
}

function MoldovaVerifyInner({ categorySlug = "moldova" }: { categorySlug?: string }) {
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
        setErrorMessage(json?.message || "No Moldova visa record found.");
      }
    } catch {
      setErrorMessage("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q = searchParams.get("q") || searchParams.get("passport") || "";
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

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/moldova?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Document / Visa Number", record.visaNumber || getExtra(record, "document_number") || "-"],
        ["Reference / IDNP", record.refNumber || getExtra(record, "requester_idnp", "idnp", "uniq") || "-"],
        ["Full Name", record.fullName || getExtra(record, "surname") || "-"],
        ["Passport Number", record.passportNumber || getExtra(record, "passport", "identity_number") || "-"],
        ["Nationality", record.nationality || "-"],
        ["Visa Type", record.visaType || "-"],
        ["Issue Date", fmtDate(record.issueDate || "")],
        ["Valid Until", fmtDate(record.expireDate || "")],
        ["Place Of Issue", getExtra(record, "place_of_issue", "issuedIn") || "-"],
        ["Duration Of Stay", getExtra(record, "durationOfStay", "duration") || "-"],
        ["Status", record.status || "Approved"],
      ]
    : [];

  return (
    <div className="md-root">
      <style>{`
        .md-root { margin: 0; background: #f8fafc; color: #101114; font-family: 'Manrope', system-ui, sans-serif; min-height: 100vh; }
        .md-header { background: #002b7f; color: #fff; }
        .md-hin { margin: 0 auto; padding: 24px 18px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; }
        .md-crest { width: 124px; height: 124px; border-radius: 50%; overflow: hidden; border: 2px solid #fff; background: #fff; }
        .md-crest img { width: 100%; height: 100%; object-fit: cover; }
        .md-title { margin: 0; font-family: Georgia, serif; font-size: 2.15rem; }
        .md-sub { margin: 0; font-size: .95rem; opacity: .92; }
        .md-accent { height: 5px; background: linear-gradient(90deg, #002b7f 0%, #fcd116 50%, #ce1126 100%); }
        .md-page { max-width: 1000px; margin: 32px auto; padding: 0 18px 40px; }
        .md-err { max-width: 720px; margin: 0 auto 18px; border: 1px solid #fecaca; background: #fef2f2; color: #991b1b; border-radius: 12px; padding: 12px 14px; font-weight: 600; }
        .md-scard { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; padding: 26px; box-shadow: 0 12px 32px rgba(14,16,20,.06); }
        .md-iwrap { display: flex; align-items: center; gap: 10px; border: 2px solid #c8ccd4; border-radius: 14px; padding: 8px 12px; margin: 16px 0 14px; }
        .md-iwrap input { flex: 1; border: none; padding: 10px 6px; font-size: 1rem; outline: none; }
        .md-vbtn { border: none; border-radius: 11px; padding: 14px 22px; font-weight: 800; font-size: .95rem; background: #002b7f; color: #fff; cursor: pointer; width: 100%; }
        .md-rcard { background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; box-shadow: 0 20px 45px rgba(14,16,20,.08); overflow: hidden; }
        .md-banner { padding: 22px; text-align: center; border-bottom: 1px solid #e3e4e8; }
        .md-ok { width: 70px; height: 70px; margin: 0 auto 10px; border-radius: 50%; background: #2db24a; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 34px; }
        .md-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; padding: 24px; }
        .md-detail { border-bottom: 1px dashed #dde0e7; padding-bottom: 10px; }
        .md-lbl { display: block; color: #505560; font-size: .78rem; font-weight: 700; text-transform: uppercase; margin-bottom: 4px; }
        .md-val { display: block; color: #17181d; font-size: 1rem; font-weight: 700; overflow-wrap: anywhere; }
        .md-acts { display: flex; justify-content: center; gap: 10px; padding: 0 24px 24px; flex-wrap: wrap; }
        .md-btn { border: 1px solid #cbd5e1; border-radius: 10px; padding: 9px 16px; background: #fff; font-weight: 700; cursor: pointer; }
        @media (max-width: 680px) { .md-grid { grid-template-columns: 1fr; } .md-title { font-size: 1.75rem; } }
        @media print { .md-header, .md-accent, .md-acts { display: none !important; } .md-rcard { box-shadow: none; } }
      `}</style>

      <header className="md-header">
        <div className="md-hin">
          <span className="md-crest">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Flag_of_Moldova.svg/240px-Flag_of_Moldova.svg.png"
              alt="Moldova Flag"
            />
          </span>
          <h1 className="md-title">Republic of Moldova</h1>
          <p className="md-sub">Visa Verification System &bull; Sistemul de Verificare a Vizelor</p>
        </div>
      </header>
      <div className="md-accent" />

      <main className="md-page">
        {searched && !loading && errorMessage && <div className="md-err">{errorMessage}</div>}
        {!record ? (
          <section className="md-scard">
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: 6 }}>
              Verify Moldova Visa Record
            </h2>
            <p style={{ color: "#3f434b", fontSize: ".95rem" }}>
              Enter IDNP, Document Number, Passport Number, or Unique Reference to retrieve
              official verification details.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="md-iwrap">
                <input
                  type="text"
                  placeholder="IDNP / Document No / Passport No"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="md-vbtn" disabled={loading}>
                {loading ? "VERIFYING..." : "VERIFY VISA"}
              </button>
            </form>
          </section>
        ) : (
          <section className="md-rcard">
            <div className="md-banner">
              <div className="md-ok">&#10003;</div>
              <h2 style={{ margin: 0, color: "#1a8d3f", fontSize: "1.75rem", fontWeight: 800 }}>
                Visa Verified
              </h2>
            </div>
            <div className="md-grid">
              {fields
                .filter(([, val]) => hasValue(val))
                .map(([lbl, val]) => (
                  <div key={lbl} className="md-detail">
                    <span className="md-lbl">{lbl}</span>
                    <span className="md-val">{val}</span>
                  </div>
                ))}
              {qrUrl && (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", paddingTop: 10 }}>
                  <img src={qrUrl} alt="QR Code" style={{ width: 120, height: 120, margin: "0 auto", border: "1px solid #e2e8f0", padding: 4 }} />
                </div>
              )}
            </div>
            <div className="md-acts">
              <button
                type="button"
                className="md-btn"
                onClick={() => {
                  setRecord(null);
                  setSearched(false);
                }}
              >
                Search Again
              </button>
              <button type="button" className="md-btn" onClick={() => window.print()}>
                Print / Save PDF
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export function MoldovaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MoldovaVerifyInner {...props} />
    </Suspense>
  );
}
