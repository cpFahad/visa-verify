"use client";

import { useState, useEffect, useRef, Suspense } from "react";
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
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}/${d.getFullYear()}`;
}

function MoldovaProbasiVerifyInner({
  categorySlug = "invitation-moldova",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visaNo, setVisaNo] = useState("");
  const [captchaCode, setCaptchaCode] = useState("MD7P4Q");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  const drawCaptcha = (code: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#dee9ed";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = `rgb(${80 + Math.floor(Math.random() * 70)}, ${
        120 + Math.floor(Math.random() * 60)
      }, ${160 + Math.floor(Math.random() * 60)})`;
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1.5, 1.5);
    }
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.textBaseline = "middle";
    for (let i = 0; i < code.length; i++) {
      const x = 22 + i * 26;
      const y = canvas.height / 2 + (Math.random() * 4 - 2);
      ctx.fillStyle = "rgba(60, 110, 160, 0.45)";
      ctx.fillText(code[i], x + 1, y + 1);
      ctx.fillStyle = "#1b4f8c";
      ctx.fillText(code[i], x, y);
    }
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = "rgba(70,120,170,.25)";
      ctx.beginPath();
      ctx.moveTo(0, Math.random() * canvas.height);
      ctx.lineTo(canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
  };

  const refreshCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let next = "";
    for (let i = 0; i < 6; i++) next += chars[Math.floor(Math.random() * chars.length)];
    setCaptchaCode(next);
    setTimeout(() => drawCaptcha(next), 0);
  };

  useEffect(() => {
    if (!record) refreshCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record]);

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setErrorMessage("");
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
        setErrorMessage(
          "No visa was found for the entered details. Please check the visa number and try again."
        );
      }
    } catch {
      setErrorMessage("Server error while searching.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q =
      searchParams.get("visa_number") ||
      searchParams.get("keyword") ||
      searchParams.get("passport") ||
      searchParams.get("q") ||
      "";
    if (id) void runSearch({ id });
    else if (q) {
      setVisaNo(q);
      void runSearch({ q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMessage("Codul de verificare este incorect. Vă rugăm să reîncercați.");
      setCaptchaInput("");
      refreshCaptcha();
      return;
    }
    if (!visaNo.trim()) return;
    void runSearch({ q: visaNo.trim() });
  };

  const fullName = record ? record.fullName || "" : "";
  const parts = fullName.trim().split(/\s+/);
  const surname = record ? getExtra(record, "last_name", "surname") || parts.slice(1).join(" ") || "" : "";
  const firstName = record ? getExtra(record, "first_name") || parts[0] || "" : "";
  const dob = record ? fmtDate(getExtra(record, "date_of_birth", "birth_date", "dob")) : "";
  const citizenship = record ? record.nationality || getExtra(record, "country", "citizenship") || "" : "";
  const passport = record ? record.passportNumber || getExtra(record, "travel_document_number", "identity_number") || "" : "";
  const validityTo = record ? fmtDate(record.expireDate || getExtra(record, "visa_validity_to", "valid_until")) : "-";
  const status = record ? record.status || "Issued visa" : "";
  const visaType = record ? record.visaType || "D/AM" : "";
  const purpose = record ? getExtra(record, "purpose") || "Hired for work" : "";
  const photoUrl = record ? getImgUrl(record.applicantImage) : "";

  return (
    <div className="mp-root">
      <style>{`
        .mp-root { font-family: Arial, Helvetica, sans-serif; background: #fff; color: #222; min-height: 100vh; }
        .mp-wrap { max-width: 1008px; margin: 0 auto; background: #fff; padding: 0 8px; }
        .mp-crumb { font-size: 13px; color: #333; padding: 6px 0 3px; }
        .mp-banner img { width: 100%; display: block; }
        .mp-nav { width: 100%; background: #205ca4; display: flex; height: 38px; border-bottom: 2px solid #1a4f8e; overflow-x: auto; }
        .mp-tab { position: relative; display: flex; align-items: center; color: #fff; font-size: 11.5px; font-weight: 700; padding: 0 16px; white-space: nowrap; border-right: 1px solid rgba(255,255,255,.2); }
        .mp-tab::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; }
        .mp-tab.active { background: #1b4f8c; }
        .mp-t1::before { background: #eab308; }
        .mp-t2::before { background: #9333ea; }
        .mp-t3::before { background: #06b6d4; }
        .mp-t4::before { background: #3b82f6; }
        .mp-t5::before { background: #ef4444; }
        .mp-t6::before { background: #f59e0b; }
        .mp-main { display: flex; gap: 24px; padding: 16px 0 35px; align-items: flex-start; }
        .mp-side { width: 220px; flex-shrink: 0; }
        .mp-scard { border: 1px solid #7a9cb5; background: #fff; padding: 6px; }
        .mp-sbtn { display: block; background: #2b74ba; color: #fff; font-size: 11px; padding: 7px 8px; margin-bottom: 4px; border-radius: 4px; text-align: center; font-weight: 600; }
        .mp-body { flex: 1; min-width: 0; }
        .mp-ptitle { font-size: 24px; font-weight: 400; color: #222; margin-bottom: 10px; }
        .mp-dot { border-top: 1px dotted #999; margin-bottom: 16px; }
        .mp-tabhead { font-size: 13px; font-weight: 700; color: #222; border-bottom: 1px solid #c2c2c2; padding-bottom: 4px; margin-bottom: 10px; max-width: 460px; }
        .mp-box { background: #dee9ed; padding: 16px 18px; max-width: 440px; font-size: 12.5px; color: #000; }
        .mp-lbl { display: block; font-size: 12px; color: #222; margin-bottom: 5px; }
        .mp-inp { width: 100%; height: 27px; border: 1px solid #7f9db9; background: #fff; padding: 2px 6px; font-size: 13px; margin-bottom: 12px; }
        .mp-btn { background: #3572b0; color: #fff; border: 1px solid #23588f; border-radius: 4px; padding: 5px 26px; font-size: 12px; font-weight: 600; cursor: pointer; }
        .mp-err { background: #fee2e2; border: 1px solid #ef4444; color: #b91c1c; padding: 9px 12px; font-size: 12.5px; margin-bottom: 12px; max-width: 440px; }
        .mp-res-top { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px; }
        .mp-photo { width: 96px; height: 114px; flex-shrink: 0; border: 1px solid #739eb3; background: #fff; overflow: hidden; }
        .mp-photo img { width: 100%; height: 100%; object-fit: cover; }
        .mp-footer { border-top: 1px solid #222; padding: 10px 0 24px; display: flex; justify-content: space-between; font-size: 12.5px; color: #666; }
        @media (max-width: 768px) { .mp-main { flex-direction: column; } .mp-side { width: 100%; } }
      `}</style>

      <div className="mp-wrap">
        <div className="mp-crumb">{record ? "" : "Verifica viza"}</div>
        <header className="mp-banner">
          <img src="/images/moldova-probasi/moldova_header.png" alt="Republic of Moldova eVisa" />
        </header>
        <nav className="mp-nav">
          <span className="mp-tab mp-t1">START</span>
          <span className="mp-tab mp-t2">{record ? "DO I NEED A VISA?" : "AM NEVOIE DE VIZA?"}</span>
          <span className="mp-tab mp-t3">{record ? "APPLY NOW" : "APLICA ACUM"}</span>
          <span className="mp-tab mp-t4">{record ? "CONTINUE APPLICATION" : "CONTINUA APLICAREA"}</span>
          <span className="mp-tab mp-t5">{record ? "CHECK YOUR APPLICATION STATUS" : "VERIFICA STATUS"}</span>
          <span className="mp-tab mp-t6 active">{record ? "CHECK VISA" : "VERIFICA VIZA"}</span>
        </nav>

        <main className="mp-main">
          <aside className="mp-side">
            <div className="mp-scard">
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                {record ? "Things you should know" : "Informații suplimentare"}
              </div>
              <span className="mp-sbtn">
                {record
                  ? "10 things you should know about the eVisa"
                  : "10 lucruri pe care trebuie sa le cunoști despre serviciul eVisa"}
              </span>
              {!record && <span className="mp-sbtn">Ghid de aplicare pentru viză</span>}
            </div>
          </aside>

          <section className="mp-body">
            {record && <h1 className="mp-ptitle">Check visa</h1>}
            <div className="mp-dot" />
            {errorMessage && <div className="mp-err">{errorMessage}</div>}

            {record ? (
              <div>
                <div className="mp-tabhead">Seeking visa</div>
                <div className="mp-box">
                  <div className="mp-res-top">
                    <div className="mp-photo">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Applicant" />
                      ) : (
                        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 11 }}>
                          No Photo
                        </div>
                      )}
                    </div>
                    <div style={{ lineHeight: 1.7 }}>
                      <div>Surname: <strong>{surname}</strong></div>
                      <div>First name: <strong>{firstName}</strong></div>
                      <div>Date of birth: <strong>{dob}</strong></div>
                      <div>Citizenship: <strong>{citizenship}</strong></div>
                      <div>Passport number: <strong>{passport}</strong></div>
                    </div>
                  </div>
                  <div style={{ lineHeight: 1.7, marginBottom: 14 }}>
                    <div>Visa status: <strong style={{ color: "#e02424" }}>{status}</strong></div>
                    <div>Visa validity: <strong>{validityTo}</strong></div>
                    <div>Visa type: <strong>{visaType}</strong></div>
                    <div>Visit purpose: <strong>{purpose}</strong></div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <button
                      type="button"
                      className="mp-btn"
                      onClick={() => {
                        setRecord(null);
                        setErrorMessage("");
                      }}
                    >
                      Another search
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="mp-tabhead">Viza cautata</div>
                <div className="mp-box">
                  <form onSubmit={handleSubmit}>
                    <label className="mp-lbl" htmlFor="mp-vn">Numarul vizei</label>
                    <input
                      id="mp-vn"
                      className="mp-inp"
                      value={visaNo}
                      onChange={(e) => setVisaNo(e.target.value)}
                      required
                    />
                    <div>
                      <canvas
                        ref={canvasRef}
                        width={200}
                        height={55}
                        onClick={refreshCaptcha}
                        style={{ display: "block", cursor: "pointer", marginBottom: 4 }}
                      />
                      <button
                        type="button"
                        onClick={refreshCaptcha}
                        style={{
                          background: "none",
                          border: "none",
                          fontSize: 11,
                          color: "#225588",
                          textDecoration: "underline",
                          marginBottom: 10,
                          cursor: "pointer",
                        }}
                      >
                        Reîncarcă
                      </button>
                    </div>
                    <label className="mp-lbl" htmlFor="mp-cap">Cod de verificare</label>
                    <input
                      id="mp-cap"
                      className="mp-inp"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      required
                    />
                    <button type="submit" className="mp-btn" disabled={loading}>
                      {loading ? "..." : "Verifica"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        </main>

        <footer className="mp-footer">
          <span style={{ color: "#999" }}>Version: 1.6.1.0</span>
          <span>
            E-mail: <span style={{ color: "#336699", textDecoration: "underline" }}>evisa@mfa.gov.md</span>
          </span>
        </footer>
      </div>
    </div>
  );
}

export function MoldovaProbasiVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MoldovaProbasiVerifyInner {...props} />
    </Suspense>
  );
}
