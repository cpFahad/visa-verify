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

function MinistryWorkVerifyInner({
  categorySlug = "ministry-work-visa",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [decisionNo, setDecisionNo] = useState("");
  const [namePass, setNamePass] = useState("");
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
        setErrorMessage(
          "Nu a fost găsită nicio decizie IGM care să corespundă datelor introduse."
        );
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const d = searchParams.get("decision_no") || "";
    const np = searchParams.get("name_pass") || searchParams.get("keyword") || searchParams.get("q") || "";
    if (id) void runSearch({ id });
    else if (d || np) {
      if (d) setDecisionNo(d);
      if (np) setNamePass(np);
      void runSearch({ q: d || np });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = decisionNo.trim() || namePass.trim();
    if (!q) return;
    void runSearch({ q });
  };

  const decisionNumber = record
    ? getExtra(record, "decision_number") || record.refNumber || record.visaNumber || ""
    : "";
  const decisionDate = record ? getExtra(record, "decision_date") || record.issueDate || "" : "";
  const location = record ? getExtra(record, "location") || "mun. Bălți" : "";
  const legalArticles = record
    ? getExtra(record, "legal_articles") ||
      "art. 31, 32, 43¹, 43², 43⁴ Legea nr. 200 din 16.07.2010"
    : "";
  const employerName = record ? getExtra(record, "employer_name", "company_name") : "";
  const citizenship = record ? getExtra(record, "citizenship") || record.nationality || "" : "";
  const fullName = record ? record.fullName || "" : "";
  const dateOfBirth = record ? getExtra(record, "date_of_birth", "dob") : "";
  const passportSeries = record ? getExtra(record, "passport_series") || "A" : "";
  const passportNumber = record ? record.passportNumber || "" : "";
  const expiryDate = record ? getExtra(record, "expiry_date") || record.expireDate || "" : "";
  const directorTitle = record
    ? getExtra(record, "director_title") || "Șef adjunct Direcție regională"
    : "";
  const directorName = record ? getExtra(record, "director_name") : "";
  const executorName = record ? getExtra(record, "executor_name") : "";
  const executorPhone = record ? getExtra(record, "executor_phone") : "";
  const headerAddress = record
    ? getExtra(record, "header_address") || "MD 3100, mun. Bălți, str. Moscovei, 9"
    : "";
  const headerPhone = record ? getExtra(record, "header_phone") || "0(231) 5-90-04" : "";
  const headerEmail = record ? getExtra(record, "header_email") || "nord@igm.gov.md" : "";

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/ministry-work-verify?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="igm-root">
      <style>{`
        .igm-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: #f1f5f9; color: #1e293b; min-height: 100vh; display: flex; flex-direction: column; }
        .igm-topbar { background: #06172e; color: rgba(255,255,255,.85); font-size: 13px; padding: 8px 20px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
        .igm-header { background: #0b2545; color: #fff; padding: 14px 20px; box-shadow: 0 4px 20px rgba(0,0,0,.15); }
        .igm-hin { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .igm-brand { display: flex; align-items: center; gap: 12px; }
        .igm-brand img { height: 48px; width: auto; object-fit: contain; }
        .igm-brand h1 { font-size: 16px; font-weight: 800; font-family: "Times New Roman", Georgia, serif; margin: 0; }
        .igm-brand span { font-size: 12px; color: rgba(255,255,255,.75); }
        .igm-hero { background: linear-gradient(135deg, #0b2545 0%, #134074 60%, #06172e 100%); color: #fff; padding: 56px 20px 72px; flex: 1; }
        .igm-heroin { max-width: 960px; margin: 0 auto; }
        .igm-hbadge { display: inline-flex; background: rgba(197,155,39,.2); border: 1px solid rgba(197,155,39,.4); color: #fef08a; padding: 6px 16px; border-radius: 999px; font-size: 12.5px; font-weight: 700; margin-bottom: 18px; text-transform: uppercase; }
        .igm-hero h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 900; font-family: "Times New Roman", Georgia, serif; line-height: 1.15; margin-bottom: 14px; }
        .igm-hero h2 span { color: #c59b27; }
        .igm-scard { background: #fff; color: #1e293b; border-radius: 16px; padding: 28px; box-shadow: 0 20px 45px rgba(0,0,0,.25); margin-top: 26px; }
        .igm-srow { display: flex; gap: 14px; align-items: flex-end; flex-wrap: wrap; }
        .igm-sf { flex: 1; min-width: 220px; }
        .igm-sf label { display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #475569; margin-bottom: 6px; }
        .igm-sf input { width: 100%; height: 48px; padding: 0 14px; border-radius: 8px; border: 2px solid #cbd5e1; font-size: 15px; }
        .igm-submit { background: #c59b27; color: #0b2545; border: none; height: 48px; padding: 0 28px; border-radius: 8px; font-size: 15px; font-weight: 800; cursor: pointer; }
        .igm-err { margin-top: 16px; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 12px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; }
        .igm-toolbar { max-width: 210mm; width: calc(100% - 24px); margin: 22px auto 16px; display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; background: #fff; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,.06); flex-wrap: wrap; gap: 10px; }
        .igm-pscroll { overflow-x: auto; padding: 0 12px 40px; }
        .igm-page { width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; padding: 15mm 20mm; box-shadow: 0 4px 20px rgba(0,0,0,.08); font-family: "Times New Roman", Times, serif; color: #000; font-size: 14.5px; line-height: 1.45; }
        .igm-solid { display: inline-block; text-align: center; font-weight: 700; border-bottom: 1px solid #000; padding: 0 10px 1px; }
        .igm-footer { background: #06172e; color: rgba(255,255,255,.7); padding: 20px; text-align: center; font-size: 13px; margin-top: auto; }
        @media print { .igm-topbar, .igm-header, .igm-toolbar, .igm-footer { display: none !important; } .igm-root { background: #fff; } .igm-pscroll { padding: 0; } .igm-page { box-shadow: none; margin: 0; } }
      `}</style>

      <div className="igm-topbar">
        <span>Ministerul Afacerilor Interne al Republicii Moldova</span>
        <span>Inspectoratul General pentru Migrație &bull; igm.gov.md</span>
      </div>
      <header className="igm-header">
        <div className="igm-hin">
          <div className="igm-brand">
            <img src="/images/ministry-work/ministry-work/logo.png" alt="IGM Logo" />
            <img src="/images/ministry-work/ministry-work/logo2.png" alt="Moldova Crest" />
            <div>
              <h1>Inspectoratul General pentru Migrație</h1>
              <span>Sistemul Oficial de Verificare Decizii Ședere</span>
            </div>
          </div>
        </div>
      </header>

      {!record ? (
        <section className="igm-hero">
          <div className="igm-heroin">
            <div className="igm-hbadge">Republica Moldova &mdash; Sistem Oficial de Verificare</div>
            <h2>
              Verificare Decizie Drept de <span>Ședere Provizorie pentru Muncă</span>
            </h2>
            <p style={{ fontSize: 16.5, color: "rgba(255,255,255,.82)", maxWidth: 720 }}>
              Portalul oficial de validare în timp real a deciziilor emise de Inspectoratul
              General pentru Migrație (Direcția regională Nord).
            </p>
            <div className="igm-scard">
              <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0b2545", fontFamily: "Georgia, serif", marginBottom: 4 }}>
                Formular de Verificare Decizie
              </h3>
              <p style={{ fontSize: 13.5, color: "#64748b", marginBottom: 18 }}>
                Introduceți numărul deciziei și/sau pașaportul solicitantului.
              </p>
              <form onSubmit={handleSubmit}>
                <div className="igm-srow">
                  <div className="igm-sf">
                    <label htmlFor="igm-d">Număr Decizie (Decision No.)</label>
                    <input
                      id="igm-d"
                      value={decisionNo}
                      onChange={(e) => setDecisionNo(e.target.value)}
                      placeholder="ex: 8584"
                    />
                  </div>
                  <div className="igm-sf">
                    <label htmlFor="igm-p">Nume sau Număr Pașaport</label>
                    <input
                      id="igm-p"
                      value={namePass}
                      onChange={(e) => setNamePass(e.target.value)}
                      placeholder="Passport No. or Name"
                    />
                  </div>
                  <button type="submit" className="igm-submit" disabled={loading}>
                    {loading ? "Verifying..." : "Verifică Decizia →"}
                  </button>
                </div>
              </form>
              {searched && !loading && errorMessage && <div className="igm-err">{errorMessage}</div>}
            </div>
          </div>
        </section>
      ) : (
        <main style={{ flex: 1 }}>
          <div className="igm-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700 }}>
              <span>Decizie IGM nr. {decisionNumber}</span>
              <span style={{ background: "#dcfce7", color: "#166534", fontSize: 11.5, padding: "4px 12px", borderRadius: 999 }}>
                VALIDĂ / VERIFIED
              </span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  setRecord(null);
                  setSearched(false);
                }}
                style={{ background: "#64748b", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}
              >
                &larr; Căutare Nouă
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ background: "#2563eb", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}
              >
                Print / Save PDF
              </button>
            </div>
          </div>

          <div className="igm-pscroll">
            <div className="igm-page">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <img src="/images/ministry-work/ministry-work/logo.png" alt="Logo" style={{ width: 66, height: 76, objectFit: "contain" }} />
                <div style={{ textAlign: "center", flex: 1 }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700 }}>Ministerul Afacerilor Interne al Republicii Moldova</h2>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>Inspectoratul General pentru Migrație</h3>
                  <h4 style={{ fontSize: 15, fontWeight: 700 }}>Direcția regională Nord</h4>
                </div>
                <img src="/images/ministry-work/ministry-work/logo2.png" alt="Crest" style={{ width: 66, height: 76, objectFit: "contain" }} />
              </div>
              <hr style={{ border: "none", borderTop: "1.5px solid #000", margin: "6px 0 4px" }} />
              <div style={{ textAlign: "center", fontSize: 11.5, marginBottom: 28 }}>
                {headerAddress}, tel. {headerPhone}, email: {headerEmail}
              </div>

              <div style={{ textAlign: "center", marginBottom: 30 }}>
                <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>
                  D E C I Z I E nr. <span style={{ textDecoration: "underline" }}>{decisionNumber}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>
                  cu privire la acordarea dreptului de şedere provizorie în scop de muncă<br />
                  lucrător imigrant
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginBottom: 22 }}>
                <div>{decisionDate}</div>
                <div>{location}</div>
              </div>

              <p style={{ textAlign: "justify", textIndent: 45, marginBottom: 14 }}>
                În temeiul {legalArticles} privind regimul străinilor în Republica Moldova şi
                demersului {employerName}, prin care se solicită acordarea dreptului de şedere
                provizorie pentru muncă
              </p>

              <div style={{ marginTop: 14 }}>
                cet.{" "}
                <span className="igm-solid" style={{ minWidth: 180, marginRight: 10 }}>{citizenship}</span>{" "}
                <span className="igm-solid" style={{ minWidth: 260 }}>{fullName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-around", fontSize: 11, marginBottom: 18 }}>
                <span>(cetățenia)</span>
                <span>(numele, prenumele)</span>
              </div>

              <div style={{ textAlign: "center", fontSize: 17, fontWeight: 700, letterSpacing: 3, margin: "20px 0 16px" }}>
                D E C I D :
              </div>

              <p style={{ textIndent: 45, marginBottom: 14 }}>
                Se acordă dreptul de şedere provizorie pentru muncă în Republica Moldova
              </p>
              <div>
                cet.{" "}
                <span className="igm-solid" style={{ minWidth: 180, marginRight: 10 }}>{citizenship}</span>{" "}
                <span className="igm-solid" style={{ minWidth: 260 }}>{fullName}</span>
              </div>
              <div style={{ marginTop: 14 }}>
                data naşterii <span className="igm-solid" style={{ minWidth: 120 }}>{dateOfBirth}</span>,
                paşaport naţional seria <span className="igm-solid" style={{ minWidth: 46 }}>{passportSeries}</span>,
                nr. <span className="igm-solid" style={{ minWidth: 120 }}>{passportNumber}</span>
              </div>
              <div style={{ marginTop: 14 }}>
                pe perioada de până la <span className="igm-solid" style={{ minWidth: 180 }}>{expiryDate}</span>
              </div>

              <div style={{ marginTop: 42, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <div>{directorTitle}</div>
                <div>{directorName}</div>
              </div>

              <div style={{ marginTop: 48, fontSize: 11, lineHeight: 1.4, textAlign: "justify" }}>
                <p style={{ marginBottom: 10 }}>
                  În conformitate cu prevederile art. 164, alin. (1) al Codului Administrativ al
                  Republicii Moldova nr. 116 din 19.07.2018 sunteți în drept să depuneți cererea
                  prealabilă în termen de 30 de zile de la comunicare.
                </p>
                <p>
                  Informația din acest document conține date cu caracter personal și necesită a fi
                  protejată în conformitate cu Legea nr. 133 din 08.07.2011.
                </p>
              </div>

              <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div style={{ fontSize: 11.5 }}>
                  Ex. {executorName}<br />
                  tel. {executorPhone}
                </div>
                {qrUrl && (
                  <div style={{ textAlign: "right" }}>
                    <img src={qrUrl} alt="QR Code" style={{ width: 84, height: 84, border: "1px solid #ddd", padding: 2 }} />
                    <div style={{ fontSize: 9, color: "#166534", fontWeight: 700, fontFamily: "sans-serif" }}>
                      &#10003; DECIZIE VERIFICATĂ IGM
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      <footer className="igm-footer">
        &copy; {new Date().getFullYear()} Inspectoratul General pentru Migrație &mdash; Republica Moldova
      </footer>
    </div>
  );
}

export function MinistryWorkVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MinistryWorkVerifyInner {...props} />
    </Suspense>
  );
}
