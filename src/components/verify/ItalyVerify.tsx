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

function fmtDate(val: string, short = false): string {
  const s = val.trim();
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, "0");
  if (short) {
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}-${mm}-${d.getFullYear()}`;
  }
  const mon = d.toLocaleDateString("en-GB", { month: "short" });
  return `${dd}-${mon}-${d.getFullYear()}`;
}

function ItalyVerifyInner({ categorySlug = "italy" }: { categorySlug?: string }) {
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
        setErrorMessage(json?.message || "No Italy visa found for this number.");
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

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/italy?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const fields: [string, string][] = record
    ? [
        ["Visa Number", record.visaNumber || getExtra(record, "visaNumber") || "-"],
        [
          "Reference Number",
          record.refNumber || getExtra(record, "refNumber", "boxNumber", "bxNumber") || "-",
        ],
        ["Full Name", record.fullName || getExtra(record, "name", "fullName") || "-"],
        [
          "Passport Number",
          record.passportNumber || getExtra(record, "passportNumber", "passportNo") || "-",
        ],
        ["Nationality", record.nationality || getExtra(record, "nationality") || "-"],
        ["Visa Type", record.visaType || getExtra(record, "visaType") || "-"],
        ["Issue Date", fmtDate(record.issueDate || getExtra(record, "issueDate"))],
        ["Valid From", fmtDate(getExtra(record, "validFrom", "valid_from"))],
        ["Valid Until", fmtDate(record.expireDate || getExtra(record, "validUntil", "valid_until"))],
        [
          "Place Of Issue",
          getExtra(record, "issuedIn", "placeOfIssue", "place_of_issue", "location") || "-",
        ],
        ["Entries", getExtra(record, "entries", "numberOfEntries", "ofEntry") || "-"],
        [
          "Duration Of Stay",
          getExtra(record, "durationOfStay", "periodOfStayDays", "validityDays") || "-",
        ],
        ["Remarks", getExtra(record, "remarksText", "remarks", "lavSubordinato") || "-"],
      ]
    : [];

  return (
    <div className="it-root">
      <style>{`
        .it-root { margin: 0; background: radial-gradient(circle at 90% 10%, #eef6f1 0, #fff 35%); color: #101114; font-family: 'Manrope', system-ui, sans-serif; min-height: 100vh; }
        .it-header { background: #0000ff; border-bottom: 1px solid #e3e4e8; }
        .it-header-in { margin: 0 auto; padding: 22px 18px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; }
        .it-crest { width: 132px; height: 132px; border-radius: 50%; overflow: hidden; border: 2px solid #d4d6dc; background: #fff; }
        .it-crest img { width: 100%; height: 100%; object-fit: cover; }
        .it-title { margin: 0; font-family: 'Merriweather', Georgia, serif; font-size: 2.35rem; line-height: 1.2; color: #fff; }
        .it-sub { margin: 0; font-size: 1.15rem; font-weight: 800; color: #fff; }
        .it-accent { height: 4px; background: linear-gradient(90deg, #009246 0%, #fff 50%, #ce2b37 100%); }
        .it-page { max-width: 1100px; margin: 32px auto; padding: 0 18px 34px; }
        .it-err { margin: 0 auto 18px; max-width: 760px; border: 1px solid #efc7d0; background: #fff5f7; color: #8f0b22; border-radius: 12px; padding: 12px 14px; font-weight: 600; }
        .it-scard { max-width: 760px; margin: 0 auto; background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; padding: 26px; box-shadow: 0 12px 32px rgba(14,16,20,.06); }
        .it-stitle { margin: 0; font-size: 1.25rem; font-weight: 800; color: #111; }
        .it-snote { margin: 6px 0 18px; color: #3f434b; font-size: .96rem; }
        .it-iwrap { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px; border: 2px solid #c8ccd4; border-radius: 16px; padding: 8px 10px; background: #fff; margin-bottom: 12px; }
        .it-iwrap:focus-within { border-color: #009246; box-shadow: 0 0 0 3px rgba(0,146,70,.15); }
        .it-icon { width: 36px; height: 36px; border-radius: 10px; background: #eef6f1; display: inline-flex; align-items: center; justify-content: center; color: #006837; }
        .it-input { width: 100%; border: none; padding: 12px 8px; font-size: 1rem; outline: none; background: transparent; }
        .it-vbtn { border: none; border-radius: 11px; padding: 14px 22px; font-weight: 800; font-size: .95rem; background: linear-gradient(180deg, #00843D, #006837); color: #fff; cursor: pointer; display: flex; width: 100%; align-items: center; justify-content: center; gap: 8px; }
        .it-rcard { background: #fff; border: 1px solid #e3e4e8; border-radius: 18px; box-shadow: 0 20px 45px rgba(14,16,20,.1); overflow: hidden; }
        .it-banner { padding: 20px 20px 10px; text-align: center; }
        .it-okicon { width: 74px; height: 74px; margin: 0 auto 10px; border-radius: 50%; background: #2db24a; color: #fff; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 10px 20px rgba(45,178,74,.28); }
        .it-oktxt { margin: 0; color: #1a8d3f; font-weight: 800; font-size: 1.85rem; }
        .it-actions { display: flex; justify-content: center; gap: 10px; padding: 12px 20px; border-bottom: 1px solid #e3e4e8; background: linear-gradient(120deg, #fff 0%, #f0f7f3 100%); flex-wrap: wrap; }
        .it-abtn { border: 1px solid #ced1d8; border-radius: 10px; padding: 9px 16px; background: #fff; color: #111; font-weight: 700; font-size: .88rem; cursor: pointer; }
        .it-left { border-bottom: 1px solid #e3e4e8; padding: 22px 18px; background: linear-gradient(180deg, #fff 0%, #f4fbf6 100%); }
        .it-photo { width: 100%; max-width: 215px; margin: 0 auto; aspect-ratio: 3 / 4; border-radius: 14px; border: 1px solid #d8dbe2; overflow: hidden; background: #f3f4f7; display: flex; align-items: center; justify-content: center; }
        .it-photo img { width: 100%; height: 100%; object-fit: cover; }
        .it-right { padding: 22px 20px; }
        .it-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; }
        .it-detail { border-bottom: 1px dashed #dde0e7; padding-bottom: 10px; min-height: 60px; }
        .it-lbl { display: block; color: #505560; font-size: .79rem; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; }
        .it-val { display: block; color: #17181d; font-size: .98rem; font-weight: 700; overflow-wrap: anywhere; }
        .it-pv { display: none; }
        .it-pv-canvas { position: relative; width: 670px; height: 458px; background-image: linear-gradient(0deg, rgba(255,255,255,.2), rgba(255,255,255,.2)), url('/images/italy/italy-visa-bg.png'); background-size: cover; background-position: center; margin: 0 auto; overflow: hidden; }
        .it-pvo { position: absolute; color: #5a5252; font-weight: 700; font-family: "OCR-B", monospace; font-size: 16px; }
        @media (max-width: 680px) { .it-title { font-size: 1.9rem; } .it-grid { grid-template-columns: 1fr; } }
        @media print { .it-header, .it-accent, .it-scard, .it-err, .it-rcard { display: none !important; } .it-page { margin: 0; padding: 0; max-width: none; } .it-pv { display: block !important; } }
      `}</style>

      <header className="it-header">
        <div className="it-header-in">
          <span className="it-crest">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Flag_of_Italy.svg/240px-Flag_of_Italy.svg.png"
              alt="Italy Flag"
            />
          </span>
          <div>
            <h1 className="it-title">Republic of Italy</h1>
            <p className="it-sub">Visa Verification System</p>
          </div>
        </div>
      </header>
      <div className="it-accent" />

      <main className="it-page">
        {searched && !loading && errorMessage && <div className="it-err">{errorMessage}</div>}

        {!record ? (
          <section className="it-scard">
            <h2 className="it-stitle">Verify Italy Visa Record</h2>
            <p className="it-snote">
              Enter Passport Number or Box Number to retrieve official verification details.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="it-iwrap">
                <span className="it-icon">&#128179;</span>
                <input
                  className="it-input"
                  type="text"
                  placeholder="Passport Number or Box Number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="it-vbtn" disabled={loading}>
                &#128737; {loading ? "VERIFYING..." : "VERIFY VISA"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="it-rcard">
              <div className="it-banner">
                <span className="it-okicon">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 7 10 17l-6-6"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 className="it-oktxt">Visa Verified</h2>
              </div>
              <div className="it-actions">
                <button
                  type="button"
                  className="it-abtn"
                  onClick={() => {
                    setRecord(null);
                    setSearched(false);
                  }}
                >
                  Search Again
                </button>
                <button type="button" className="it-abtn" onClick={() => window.print()}>
                  Print / Save PDF
                </button>
              </div>
              <aside className="it-left">
                <div className="it-photo">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Applicant" />
                  ) : (
                    <div style={{ color: "#5c616b", fontWeight: 700, fontSize: 13 }}>
                      Applicant Photo Unavailable
                    </div>
                  )}
                </div>
              </aside>
              <section className="it-right">
                <div className="it-grid">
                  {fields
                    .filter(([, val]) => hasValue(val))
                    .map(([lbl, val]) => (
                      <div key={lbl} className="it-detail">
                        <span className="it-lbl">{lbl}</span>
                        <span className="it-val">{val}</span>
                      </div>
                    ))}
                </div>
              </section>
            </section>

            <section className="it-pv">
              <div className="it-pv-canvas">
                <div className="it-pvo" style={{ top: "20%", left: "32%" }}>
                  {fmtDate(record.issueDate || "", true)}
                </div>
                <div className="it-pvo" style={{ top: "18%", left: "68%" }}>
                  {fmtDate(getExtra(record, "validFrom"), true)}
                </div>
                <div className="it-pvo" style={{ top: "46%", left: "32%" }}>
                  {fmtDate(record.expireDate || "", true)}
                </div>
                <div className="it-pvo" style={{ top: "28%", left: "38%" }}>
                  {record.visaType || ""}
                </div>
                <div className="it-pvo" style={{ top: "29%", left: "61%" }}>
                  {getExtra(record, "entries", "ofEntry")}
                </div>
                <div className="it-pvo" style={{ top: "29%", right: "10%" }}>
                  {getExtra(record, "durationOfStay", "validityDays")}
                </div>
                <div className="it-pvo" style={{ top: "35%", left: "38%" }}>
                  {getExtra(record, "place_of_issue", "placeOfIssue", "issuedIn")}
                </div>
                <div className="it-pvo" style={{ top: "13%", left: "39%" }}>
                  {getExtra(record, "valableName", "countryName")}
                </div>
                <div className="it-pvo" style={{ top: "2%", right: "2%", fontSize: 20 }}>
                  {getExtra(record, "boxNumber", "bxNumber") || record.refNumber || ""}
                </div>
                <div className="it-pvo" style={{ top: "45%", left: "67%" }}>
                  {record.passportNumber || ""}
                </div>
                <div className="it-pvo" style={{ top: "52%", left: "40%" }}>
                  {record.fullName || ""}
                </div>
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Applicant"
                    style={{
                      position: "absolute",
                      top: "25%",
                      left: "1.5%",
                      width: 160,
                      height: 200,
                      objectFit: "cover",
                      opacity: 0.9,
                    }}
                  />
                )}
                <div className="it-pvo" style={{ top: "60%", left: "38%" }}>
                  {getExtra(record, "remarksText", "lavSubordinato")}
                </div>
                {qrUrl && (
                  <div
                    style={{
                      position: "absolute",
                      width: 92,
                      height: 92,
                      right: "4%",
                      bottom: "5%",
                      background: "#fff",
                      border: "1px solid #d4d6dc",
                      padding: 3,
                    }}
                  >
                    <img src={qrUrl} alt="QR" style={{ width: "100%", height: "100%" }} />
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export function ItalyVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <ItalyVerifyInner {...props} />
    </Suspense>
  );
}
