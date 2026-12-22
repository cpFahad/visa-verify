"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import JsBarcode from "jsbarcode";
import { hasValue } from "@/lib/field-utils";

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

function makeCaptcha(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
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
  if (!s || s === "-") return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${d.getFullYear()}`;
}

function MalaysiaVerifyInner({ categorySlug = "malaysia" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [passportInput, setPassportInput] = useState("");
  const [stickerInput, setStickerInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("My8Kp3");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  useEffect(() => {
    setCaptchaCode(makeCaptcha());
  }, []);

  useEffect(() => {
    if (record && barcodeRef.current) {
      const code = record.visaNumber || record.refNumber || record.passportNumber || "EVISA";
      try {
        JsBarcode(barcodeRef.current, code, {
          format: "CODE128",
          displayValue: false,
          height: 54,
          margin: 0,
          lineColor: "#111827",
        });
      } catch {
        // ignore invalid barcode chars
      }
    }
  }, [record]);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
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
        setErrorMessage("No Malaysia eVISA found matching these details.");
      }
    } catch {
      setErrorMessage("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport_number") || searchParams.get("p") || "";
    const s = searchParams.get("sticker_number") || searchParams.get("s") || "";
    if (id) void runSearch({ id });
    else if (p || s) {
      if (p) setPassportInput(p);
      if (s) setStickerInput(s);
      void runSearch({ q: p || s });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passportInput.trim() && !stickerInput.trim()) {
      setErrorMessage("Please enter at least Passport Number or Sticker Number.");
      return;
    }
    const ok = captchaInput.trim().toUpperCase() === captchaCode.toUpperCase();
    setCaptchaCode(makeCaptcha());
    setCaptchaInput("");
    if (!ok) {
      setErrorMessage("Invalid captcha code. Please try again.");
      return;
    }
    void runSearch({ q: passportInput.trim() || stickerInput.trim() });
  };

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/malaysia?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(verifyUrl)}`
    : "";
  const colors = ["#3C5028", "#78644F", "#B44632", "#507846"];

  return (
    <div className="my-root">
      <style>{`
        .my-root { font-family: 'Segoe UI', Arial, sans-serif; min-height: 100vh; display: flex; flex-direction: column; background: #f5f7fa; color: #111; }
        .my-header { background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
        .my-hin { max-width: 1400px; margin: 0 auto; padding: 10px 36px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .my-hleft { display: flex; align-items: center; gap: 10px; }
        .my-hleft img { width: 40px; height: auto; }
        .my-hleft h1 { font-size: 16px; font-weight: 600; color: #000; margin: 0; }
        .my-hleft p, .my-hright p { font-size: 12px; color: #000; margin: 0; }
        .my-hright { display: flex; flex-direction: column; align-items: flex-end; }
        .my-hright img { height: 30px; width: auto; }
        .my-main { flex: 1; padding: 40px 20px; }
        .my-scont { max-width: 800px; margin: 0 auto; background: #fff; padding: 40px 48px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,.1); }
        .my-ftitle { font-size: 20px; font-weight: 700; color: #fff; background: #003f7f; padding: 16px 24px; margin: -40px -48px 28px; border-radius: 8px 8px 0 0; }
        .my-err { background: #fff5f7; border: 2px solid #f0c0ca; border-radius: 8px; padding: 14px 18px; color: #c60f2f; font-size: 15px; font-weight: 600; margin-bottom: 22px; }
        .my-fg { margin-bottom: 22px; }
        .my-lbl { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #333; margin-bottom: 8px; }
        .my-inp { width: 100%; padding: 12px 14px; font-size: 15px; border: 1px solid #d1d5db; border-radius: 6px; outline: none; background: #fff; }
        .my-inp:focus { border-color: #003f7f; box-shadow: 0 0 0 3px rgba(0,63,127,.1); }
        .my-capwrap { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .my-cap { display: inline-flex; align-items: center; justify-content: center; gap: 5px; background: #fff; border: 1px solid #ddd; border-radius: 6px; padding: 8px 18px; height: 48px; min-width: 155px; cursor: pointer; user-select: none; }
        .my-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 26px; }
        .my-reset { padding: 14px; font-size: 16px; font-weight: 700; color: #003f7f; background: #fff; border: 2px solid #003f7f; border-radius: 6px; cursor: pointer; }
        .my-check { padding: 14px; font-size: 16px; font-weight: 700; color: #fff; background: #003f7f; border: none; border-radius: 6px; cursor: pointer; }
        .my-wrap { max-width: 1020px; margin: 0 auto; overflow-x: auto; }
        .my-acts { display: flex; gap: 10px; margin-bottom: 14px; }
        .my-btn { padding: 9px 16px; font-weight: 700; border-radius: 6px; cursor: pointer; border: none; font-size: 14px; color: #fff; background: #2563eb; }
        .my-page { width: 960px; background: #fff; padding: 48px 54px; position: relative; margin: 0 auto; box-shadow: 0 6px 24px rgba(0,0,0,.08); }
        .my-wm { position: absolute; top: 58%; left: 50%; transform: translate(-50%, -50%); opacity: .18; z-index: 0; pointer-events: none; }
        .my-wm img { width: 380px; }
        .my-content { position: relative; display: grid; grid-template-columns: 1fr 220px; gap: 12px; z-index: 2; }
        .my-row { display: grid; grid-template-columns: 195px 1fr; gap: 10px; margin-bottom: 8px; align-items: baseline; font-size: 14px; }
        .my-rlbl { text-align: right; color: #111827; font-weight: 500; }
        .my-rval { font-weight: 700; text-transform: uppercase; padding-left: 30px; word-break: break-word; }
        .my-disc { position: relative; z-index: 2; background: #d9e0e0; border-radius: 6px; padding: 16px 20px; margin-top: 22px; font-size: 14px; line-height: 1.4; }
        .my-footer { background: #003366; color: #fff; padding: 18px 20px; margin-top: auto; font-size: 14px; text-align: center; }
        @media (max-width: 680px) { .my-scont { padding: 26px 20px; } .my-ftitle { margin: -26px -20px 22px; } .my-hin { padding: 10px 16px; } .my-hright { align-items: flex-start; } }
        @media print { .my-header, .my-banner, .my-footer, .my-acts, .my-scont { display: none !important; } .my-main { padding: 0; } .my-page { box-shadow: none; width: 210mm; padding: 12mm; } }
      `}</style>

      <header className="my-header">
        <div className="my-hin">
          <div className="my-hleft">
            <img src="/images/malaysia/malaysiya-logo.png" alt="Malaysia Logo" />
            <div>
              <h1>JABATAN IMIGRESEN MALAYSIA</h1>
              <p>IMMIGRATION DEPARTMENT OF MALAYSIA</p>
            </div>
          </div>
          <div className="my-hright">
            <img src="/images/malaysia/evisa-official.png" alt="eVISA Logo" />
            <p>IMMIGRATION DEPARTMENT OF MALAYSIA</p>
          </div>
        </div>
      </header>

      {!record && (
        <div className="my-banner">
          <img style={{ width: "100%", display: "block" }} src="/images/malaysia/check-evisa-header.png" alt="Check eVISA" />
        </div>
      )}

      <main className="my-main">
        {!record ? (
          <>
            <p style={{ maxWidth: 800, margin: "0 auto 14px", fontWeight: 600 }}>
              Check eVISA Authenticity
            </p>
            <div className="my-scont">
              <h3 className="my-ftitle">Verify Your eVISA</h3>
              {errorMessage && <div className="my-err">{errorMessage}</div>}
              <form onSubmit={handleSubmit}>
                <div className="my-fg">
                  <label className="my-lbl" htmlFor="my-p">
                    Passport/Document Number <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    id="my-p"
                    className="my-inp"
                    value={passportInput}
                    onChange={(e) => setPassportInput(e.target.value)}
                    required
                  />
                </div>
                <div className="my-fg">
                  <label className="my-lbl" htmlFor="my-s">
                    Sticker Number <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    id="my-s"
                    className="my-inp"
                    value={stickerInput}
                    onChange={(e) => setStickerInput(e.target.value)}
                  />
                </div>
                <div className="my-fg">
                  <label className="my-lbl" htmlFor="my-c">
                    Captcha <span style={{ color: "red" }}>*</span>
                  </label>
                  <div className="my-capwrap">
                    <div
                      className="my-cap"
                      title="Click to refresh"
                      onClick={() => setCaptchaCode(makeCaptcha())}
                    >
                      {captchaCode.split("").map((ch, idx) => (
                        <span
                          key={idx}
                          style={{
                            color: colors[idx % colors.length],
                            fontSize: 22,
                            fontWeight: 700,
                            fontFamily: "monospace",
                            transform: `rotate(${(idx % 2 === 0 ? -1 : 1) * (4 + idx)}deg)`,
                          }}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                    <input
                      id="my-c"
                      className="my-inp"
                      style={{ flex: 1, minWidth: 160 }}
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="my-btns">
                  <button
                    type="button"
                    className="my-reset"
                    onClick={() => {
                      setPassportInput("");
                      setStickerInput("");
                      setCaptchaInput("");
                      setErrorMessage("");
                    }}
                  >
                    Reset
                  </button>
                  <button type="submit" className="my-check" disabled={loading}>
                    {loading ? "Checking..." : "Check"}
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="my-wrap">
            <div className="my-acts">
              <button
                type="button"
                className="my-btn"
                style={{ background: "#334155" }}
                onClick={() => {
                  setRecord(null);
                  setErrorMessage("");
                }}
              >
                &larr; Back to Search
              </button>
              <button type="button" className="my-btn" onClick={() => window.print()}>
                Print / Save PDF
              </button>
            </div>
            <section className="my-page">
              <div style={{ width: "100%", marginBottom: 18, position: "relative", zIndex: 2 }}>
                <img src="/images/malaysia/malaysiya-top2.png" alt="Malaysia eVISA Header" style={{ width: "100%", display: "block" }} />
              </div>
              <div className="my-wm">
                <img src="/images/malaysia/malaysia-bg.jpg" alt="" />
              </div>
              <div className="my-content" style={{ minHeight: 280 }}>
                <div>
                  {([
                    ["eVISA Number", record.visaNumber || ""],
                    ["Ref. Number", record.refNumber || ""],
                    ["eVISA Issue Date", fmtDate(record.issueDate || "")],
                    ["eVISA Expire Date", fmtDate(record.expireDate || "")],
                    ["Place of Issue", getExtra(record, "place_of_issue", "placeOfIssue")],
                    ["Remarks", getExtra(record, "remarks", "remarksText")],
                    ["Visa Fee", getExtra(record, "visa_fee", "visaFee")],
                    ["Gender", getExtra(record, "gender", "sex")],
                    ["Full Name", record.fullName || ""],
                    ["Date Of Birth", fmtDate(getExtra(record, "birthday", "dob", "date_of_birth"))],
                    ["Nationality", record.nationality || ""],
                    ["Travel Document", getExtra(record, "travel_document", "travelDocument")],
                    ["Travel Doc. No", getExtra(record, "travel_doc_no") || record.passportNumber || ""],
                    ["Travel Doc. Issue", fmtDate(getExtra(record, "travel_doc_issue"))],
                    ["Travel Doc. Expiry", fmtDate(getExtra(record, "travel_doc_expiry"))],
                  ] as [string, string][])
                    .filter(([, val]) => hasValue(val))
                    .map(([lbl, val]) => (
                      <div key={lbl} className="my-row">
                        <div className="my-rlbl">{lbl}</div>
                        <div className="my-rval">{val}</div>
                      </div>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  {photoUrl && <img src={photoUrl} alt="Applicant" style={{ width: 120, height: "auto" }} />}
                  {hasValue(record.passportNumber) && (
                    <div style={{ fontSize: 17, fontWeight: 700 }}>{record.passportNumber}</div>
                  )}
                  {qrUrl && <img src={qrUrl} alt="QR" style={{ width: 145, height: 145 }} />}
                  <svg ref={barcodeRef} style={{ maxWidth: 185 }} />
                  {hasValue(record.visaNumber) && (
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{record.visaNumber}</div>
                  )}
                </div>
              </div>
              <div className="my-disc">
                <strong>DISCLAIMER:</strong>
                <p style={{ marginTop: 6 }}>
                  This eVISA merely establishes that you are eligible to travel, but does not
                  guarantee that you are entitled to enter Malaysia. Upon arrival to Malaysia, you
                  will be inspected by a Malaysian Entry / Exit Officer.
                </p>
                <p style={{ marginTop: 6 }}>
                  For more information, please visit http://www.imi.gov.my or
                  https://malaysiavisa.imi.gov.my.
                </p>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="my-footer">&copy; {new Date().getFullYear()} | All Rights Reserved</footer>
    </div>
  );
}

export function MalaysiaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <MalaysiaVerifyInner {...props} />
    </Suspense>
  );
}
