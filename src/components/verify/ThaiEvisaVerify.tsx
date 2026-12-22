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

function ThaiEvisaVerifyInner({ categorySlug = "thai-evisa" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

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
      setRecord(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q =
      searchParams.get("q") ||
      searchParams.get("application_no") ||
      searchParams.get("passport") ||
      searchParams.get("passport_number") ||
      searchParams.get("visa_number") ||
      "";
    if (id) void runSearch({ id });
    else if (q) {
      setQuery(q);
      void runSearch({ q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    void runSearch({ q: query.trim() });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const st = (record?.status || "Approved").trim();
  const isApproved = ["approved", "active", "verified"].includes(st.toLowerCase());

  return (
    <div className="th-root">
      <style>{`
        .th-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: #f8fafc; color: #0f172a; min-height: 100vh; display: flex; flex-direction: column; }
        .th-header { background: #021e42; color: #fff; padding: 14px 24px; box-shadow: 0 2px 10px rgba(0,0,0,.15); }
        .th-hin { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; gap: 14px; }
        .th-hin img { width: 48px; height: 48px; }
        .th-main { max-width: 880px; width: 100%; margin: 40px auto; padding: 0 18px 60px; flex: 1; }
        .th-scard { background: #fff; border-radius: 12px; padding: 34px 28px; box-shadow: 0 4px 20px rgba(0,0,0,.06); border: 1px solid #e2e8f0; margin-bottom: 28px; }
        .th-form { display: flex; gap: 10px; max-width: 600px; margin: 20px auto 0; flex-wrap: wrap; }
        .th-form input { flex: 1; min-width: 220px; height: 46px; padding: 0 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14.5px; }
        .th-btn { background: #021e42; color: #fdb813; border: none; padding: 0 26px; height: 46px; border-radius: 8px; font-weight: 700; cursor: pointer; }
        .th-rcard { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.08); border: 1px solid #cbd5e1; }
        .th-rhead { background: #021e42; color: #fff; padding: 22px 26px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .th-badge { padding: 6px 16px; border-radius: 999px; font-size: 13px; font-weight: 700; }
        .th-tbl { width: 100%; border-collapse: collapse; font-size: 14px; margin-top: 16px; }
        .th-tbl th, .th-tbl td { border: 1px solid #e2e8f0; padding: 11px 14px; text-align: left; }
        .th-tbl th { background: #f8fafc; width: 38%; color: #334155; }
        .th-footer { background: #021e42; color: rgba(255,255,255,.75); padding: 22px; text-align: center; font-size: 13px; margin-top: auto; }
        @media print { .th-header, .th-scard, .th-acts, .th-footer { display: none !important; } .th-rcard { box-shadow: none; } }
      `}</style>

      <header className="th-header">
        <div className="th-hin">
          <img src="/images/thaievisa/logo.JHLDgCQ4.png" alt="Thai Emblem" />
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fdb813" }}>
              Official Website of Thailand Electronic Visa
            </div>
            <div style={{ fontSize: 12, opacity: 0.85 }}>Ministry of Foreign Affairs &bull; Royal Thai Government</div>
          </div>
        </div>
      </header>

      <main className="th-main">
        <div className="th-scard">
          <div style={{ textAlign: "center" }}>
            <img src="/images/thaievisa/logo.JHLDgCQ4.png" alt="Thai Emblem" style={{ width: 60, height: 60, margin: "0 auto 12px" }} />
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "#021e42" }}>
              Check Visa Application Status
            </h1>
            <p style={{ fontSize: 13.5, color: "#64748b", marginTop: 4 }}>
              Enter your Passport Number, Visa Number, or Transaction Reference to verify visa status.
            </p>
          </div>
          <form className="th-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Passport Number, Visa No. or Reference"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              required
            />
            <button type="submit" className="th-btn" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {searched && !loading && !record && (
          <div style={{ background: "#fff", borderRadius: 12, padding: 36, textAlign: "center", border: "1px solid #fee2e2" }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#991b1b", marginBottom: 8 }}>
              No Application Record Found
            </h3>
            <p style={{ fontSize: 14, color: "#64748b" }}>
              We could not locate any application with identifier &ldquo;<strong>{query}</strong>&rdquo;.
            </p>
          </div>
        )}

        {record && (
          <div className="th-rcard">
            <div className="th-rhead">
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <img src="/images/thaievisa/logo.JHLDgCQ4.png" alt="Thai Emblem" style={{ width: 46, height: 46 }} />
                <div>
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: "#fdb813" }}>
                    ROYAL THAI GOVERNMENT E-VISA SYSTEM
                  </h2>
                  <p style={{ fontSize: 12, opacity: 0.9 }}>
                    Ministry of Foreign Affairs &mdash; Electronic Visa Confirmation
                  </p>
                </div>
              </div>
              <span
                className="th-badge"
                style={{
                  background: isApproved ? "#dcfce7" : "#fef3c7",
                  color: isApproved ? "#166534" : "#92400e",
                }}
              >
                {st}
              </span>
            </div>
            <div style={{ padding: 26 }}>
              <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Applicant"
                    style={{ width: 106, height: 130, objectFit: "cover", borderRadius: 6, border: "1px solid #cbd5e1" }}
                  />
                )}
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, textTransform: "uppercase" }}>
                    {record.fullName || "N/A"}
                  </h3>
                  <p style={{ fontSize: 13.5, color: "#64748b", marginTop: 4 }}>
                    Nationality: <strong style={{ color: "#1e293b" }}>{record.nationality || "N/A"}</strong>
                  </p>
                </div>
              </div>

              <table className="th-tbl">
                <tbody>
                  <tr><th>Visa Number</th><td style={{ fontFamily: "monospace", fontWeight: 700, color: "#0056b3" }}>{record.visaNumber || "N/A"}</td></tr>
                  <tr><th>Transaction / Application Ref</th><td style={{ fontFamily: "monospace" }}>{record.refNumber || getExtra(record, "transaction_ref", "application_no") || "N/A"}</td></tr>
                  <tr><th>Passport Number</th><td style={{ fontWeight: 700 }}>{record.passportNumber || "N/A"}</td></tr>
                  <tr><th>Visa Category / Type</th><td>{record.visaType || "N/A"}</td></tr>
                  <tr><th>Number of Entries</th><td>{getExtra(record, "entries") || "Single Entry"}</td></tr>
                  <tr><th>Duration of Stay</th><td>{getExtra(record, "duration_of_stay") || "60 Days"}</td></tr>
                  <tr><th>Date of Issuance</th><td>{record.issueDate || "N/A"}</td></tr>
                  <tr><th>Valid Until (Expiry Date)</th><td style={{ color: "#b91c1c", fontWeight: 600 }}>{record.expireDate || "N/A"}</td></tr>
                  <tr><th>Issuing Diplomatic Mission</th><td>{getExtra(record, "issuing_authority") || "Royal Thai Embassy"}</td></tr>
                </tbody>
              </table>

              <div className="th-acts" style={{ marginTop: 22, display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="th-btn" onClick={() => window.print()}>
                  Print Confirmation
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="th-footer">
        &copy; {new Date().getFullYear()} Department of Consular Affairs, Ministry of Foreign Affairs of Thailand
      </footer>
    </div>
  );
}

export function ThaiEvisaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <ThaiEvisaVerifyInner {...props} />
    </Suspense>
  );
}
