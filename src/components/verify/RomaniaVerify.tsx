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

function fmtDate(val: string): string {
  const s = val.trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${d.getFullYear()}`;
}

function RomaniaVerifyInner({ categorySlug = "romania" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [sticker, setSticker] = useState("");
  const [passport, setPassport] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
    setSearched(true);
    setErrorMessage("");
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
        setErrorMessage("No Romania visa sticker found matching the provided details.");
      }
    } catch {
      setErrorMessage("Server error while checking visa sticker.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport_number") || searchParams.get("passport") || "";
    const s = searchParams.get("sticker_number") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (p || s) {
      if (p) setPassport(p);
      if (s) setSticker(s);
      void runSearch({ q: p || s });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = passport.trim() || sticker.trim();
    if (!q) return;
    void runSearch({ q });
  };

  const usefulLinks = [
    "Q&A - Schengen",
    "Latest information of interest",
    "Representation Arrangements",
    "Personal data protection",
    "Do you need a visa?",
    "Calculation of the right of stay",
    "Entry conditions",
    "Information campaign European Entry-Exit System (EES)",
    "Types of visas and the purpose of your trip",
    "Supporting documents required in order to lodge a visa application",
    "Visa fees",
    "How to apply",
    "Relevant legislation",
  ];

  return (
    <div className="ro-root">
      <style>{`
        .ro-root { font-family: Arial, Helvetica, sans-serif; background: #fff; color: #1e293b; min-height: 100vh; display: flex; flex-direction: column; }
        .ro-header { background: linear-gradient(180deg, #0b3c69 0%, #07294a 100%); color: #fff; padding: 14px 28px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
        .ro-hleft { display: flex; align-items: center; gap: 14px; }
        .ro-seal { width: 58px; height: 58px; border-radius: 50%; background: #fff; padding: 4px; overflow: hidden; }
        .ro-seal img { width: 100%; height: 100%; object-fit: contain; }
        .ro-dept { font-size: 20px; font-weight: 700; }
        .ro-hright { text-align: right; }
        .ro-portal { font-size: 15px; font-weight: 700; color: #fab800; }
        .ro-alert { background: #f59e0b; color: #111; font-size: 12.5px; font-weight: 700; padding: 8px 20px; text-align: center; }
        .ro-body { max-width: 1060px; width: 100%; margin: 24px auto; padding: 0 16px; flex: 1; }
        .ro-cols { display: flex; gap: 28px; align-items: flex-start; }
        .ro-left { flex: 1; min-width: 0; }
        .ro-title { font-size: 24px; color: #0c4372; margin-bottom: 16px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
        .ro-form { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 22px; border-radius: 4px; max-width: 480px; }
        .ro-row { margin-bottom: 16px; }
        .ro-lbl { display: block; font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 6px; }
        .ro-inp { width: 100%; padding: 9px 12px; border: 1px solid #94a3b8; border-radius: 3px; font-size: 14px; background: #fff; }
        .ro-btn { background: #0c4372; color: #fff; border: none; padding: 10px 22px; font-size: 13.5px; font-weight: 700; border-radius: 3px; cursor: pointer; }
        .ro-err { background: #fef2f2; border: 1px solid #f87171; color: #991b1b; padding: 12px 14px; border-radius: 4px; margin-bottom: 16px; font-size: 13.5px; max-width: 480px; }
        .ro-card { margin-top: 24px; border: 1px solid #cbd5e1; border-radius: 4px; padding: 18px; background: #fff; }
        .ro-tbl { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .ro-tbl th, .ro-tbl td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }
        .ro-tbl th { background: #f8fafc; width: 38%; color: #0c4372; }
        .ro-side { width: 290px; flex-shrink: 0; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 4px; overflow: hidden; }
        .ro-sh { background: #0c4372; color: #fff; padding: 9px 12px; font-size: 13px; font-weight: 700; }
        .ro-side li { list-style: none; padding: 6px 12px; border-bottom: 1px dotted #cbd5e1; font-size: 11.5px; color: #0c4372; }
        .ro-footer { max-width: 980px; margin: 36px auto 20px; padding: 16px; text-align: center; border-top: 1px solid #e2e8f0; }
        @media (max-width: 820px) { .ro-cols { flex-direction: column; } .ro-side { width: 100%; } .ro-hright { text-align: left; } }
        @media print { .ro-header, .ro-alert, .ro-side, .ro-form, .ro-footer, .ro-acts { display: none !important; } }
      `}</style>

      <header className="ro-header">
        <div className="ro-hleft">
          <div className="ro-seal">
            <img src="/images/romania/romania-logo.png" alt="Emblem of Romania" />
          </div>
          <div className="ro-dept">Ministry of Foreign Affairs</div>
        </div>
        <div className="ro-hright">
          <div className="ro-portal">E-VISA - Apply for a Visa Online</div>
          <div style={{ fontSize: 12, color: "#e2e8f0", marginTop: 4 }}>Romania &bull; EN</div>
        </div>
      </header>
      <div className="ro-alert">
        NEW! Registration procedures at the borders for non-EU nationals - Entry/Exit.
      </div>

      <div className="ro-body">
        <div className="ro-cols">
          <main className="ro-left">
            <h1 className="ro-title">Check visa sticker</h1>
            {searched && !loading && errorMessage && <div className="ro-err">{errorMessage}</div>}
            <form className="ro-form" onSubmit={handleSubmit}>
              <div className="ro-row">
                <label className="ro-lbl" htmlFor="ro-st">
                  Sticker number <span style={{ fontWeight: 400, color: "#64748b" }}>(Optional)</span>
                </label>
                <input
                  id="ro-st"
                  className="ro-inp"
                  placeholder="e.g. 047678546 (Optional)"
                  value={sticker}
                  onChange={(e) => setSticker(e.target.value)}
                />
              </div>
              <div className="ro-row">
                <label className="ro-lbl" htmlFor="ro-p">
                  Passport number <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  id="ro-p"
                  className="ro-inp"
                  placeholder="e.g. A17585176"
                  value={passport}
                  onChange={(e) => setPassport(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="ro-btn" disabled={loading}>
                {loading ? "Checking..." : "Check your visa sticker"}
              </button>
            </form>

            {record && (
              <div className="ro-card">
                <table className="ro-tbl">
                  <tbody>
                    {([
                      ["Sticker / Visa Number", record.visaNumber],
                      ["Reference Number", record.refNumber || getExtra(record, "boxNumber")],
                      ["Applicant Full Name", record.fullName],
                      ["Passport Number", record.passportNumber],
                      ["Nationality", record.nationality],
                      ["Visa Type", record.visaType],
                      ["Issue Date", fmtDate(record.issueDate || "")],
                      ["Valid Until", fmtDate(record.expireDate || "")],
                    ] as [string, string | undefined][])
                      .filter(([, val]) => hasValue(val))
                      .map(([lbl, val]) => (
                        <tr key={lbl}><th>{lbl}</th><td>{val}</td></tr>
                      ))}
                    <tr>
                      <th>Status</th>
                      <td>
                        <span style={{ color: "#15803d", fontWeight: 700 }}>
                          &#10003; {record.status || "Approved"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="ro-acts" style={{ marginTop: 14, display: "flex", gap: 10, justifyContent: "center" }}>
                  <button type="button" className="ro-btn" onClick={() => window.print()}>
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    className="ro-btn"
                    style={{ background: "#475569" }}
                    onClick={() => {
                      setRecord(null);
                      setSearched(false);
                    }}
                  >
                    Check another visa sticker
                  </button>
                </div>
              </div>
            )}
          </main>

          <aside className="ro-side">
            <div className="ro-sh">Useful links</div>
            <ul style={{ padding: 0, margin: 0 }}>
              {usefulLinks.map((lnk) => (
                <li key={lnk}>&gt; {lnk}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      <footer className="ro-footer">
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 28, flexWrap: "wrap", marginBottom: 12 }}>
          <img src="/images/romania/romania-logo.png" alt="Romania MFA" style={{ height: 42 }} />
          <div style={{ textAlign: "left", fontSize: 11, color: "#334155" }}>
            <strong>Guvernul Rom&acirc;niei</strong>
            <br />
            Ministerul Afacerilor Externe &bull; Centrul Național de Vize
          </div>
          <div style={{ background: "#0c4372", color: "#fff", fontWeight: 800, padding: "6px 12px", borderRadius: 3 }}>
            PODCA
          </div>
        </div>
        <p style={{ fontSize: 10.5, color: "#64748b" }}>
          This material does not represent the official position of the European Union or the
          Ministry of Foreign Affairs of Romania.
        </p>
      </footer>
    </div>
  );
}

export function RomaniaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <RomaniaVerifyInner {...props} />
    </Suspense>
  );
}
