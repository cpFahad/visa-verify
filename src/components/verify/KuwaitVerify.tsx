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

function KuwaitVerifyInner({ categorySlug = "kuwait-evisa" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "inquiry">("home");
  const [tab, setTab] = useState<"details" | "qrcode">("details");
  const [sheetMode, setSheetMode] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const [trackInput, setTrackInput] = useState("");
  const [visaNo, setVisaNo] = useState("");
  const [moiRef, setMoiRef] = useState("");
  const [passportNo, setPassportNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setLoading(true);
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
        setTab("details");
      } else {
        setErrorMsg(
          "No visa record found matching the provided inquiry details. Please verify your Visa Number, MOI Reference, or Passport Number and try again."
        );
      }
    } catch {
      setErrorMsg("Database error while verifying Kuwait visa.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p =
      searchParams.get("passport_number") ||
      searchParams.get("passport") ||
      searchParams.get("q") ||
      "";
    const v = searchParams.get("visa_number") || "";
    if (id) {
      setView("inquiry");
      void runSearch({ id });
    } else if (p || v) {
      setView("inquiry");
      if (p) setPassportNo(p);
      if (v) setVisaNo(v);
      void runSearch({ q: p || v });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const key = passportNo.trim() || visaNo.trim() || moiRef.trim();
    if (!key) return;
    setSheetMode(false);
    void runSearch({ q: key });
  };

  const nameEn = record ? getExtra(record, "name_en") || record.fullName || "" : "";
  const nameAr = record ? getExtra(record, "name_ar") : "";
  const visaNumber = record ? record.visaNumber || getExtra(record, "visa_number") : "";
  const visaTypeEn = record ? getExtra(record, "visa_type_en") || record.visaType || "" : "";
  const visaTypeAr = record ? getExtra(record, "visa_type_ar") : "";
  const expiryDate = record ? record.expireDate || getExtra(record, "expiry_date") : "";
  const issueDate = record ? record.issueDate || getExtra(record, "issue_date") : "";
  const referenceNo = record ? record.refNumber || getExtra(record, "reference_no") : "";
  const nationalityEn = record
    ? getExtra(record, "nationality_en") || record.nationality || ""
    : "";
  const nationalityAr = record ? getExtra(record, "nationality_ar") : "";
  const sexRaw = record ? getExtra(record, "sex_en", "gender").toUpperCase() : "";
  const sexDisplay =
    sexRaw === "M" || sexRaw === "MALE"
      ? "Male"
      : sexRaw === "F" || sexRaw === "FEMALE"
      ? "Female"
      : sexRaw || "-";
  const sexAr = record ? getExtra(record, "sex_ar") : "";
  const occupationEn = record ? getExtra(record, "occupation_en", "occupation") : "";
  const occupationAr = record ? getExtra(record, "occupation_ar") : "";
  const birthDate = record ? getExtra(record, "birth_date", "dob") : "";
  const recPassport = record ? record.passportNumber || "" : "";
  const passportTypeAr = record ? getExtra(record, "passport_type_ar") : "";
  const passportIssue = record ? getExtra(record, "passport_issue_date") : "";
  const passportExpiry = record ? getExtra(record, "passport_expiry_date") : "";
  const sponsorAr = record ? getExtra(record, "sponsor_ar") : "";
  const sponsorEn = record ? getExtra(record, "sponsor_en") : "";
  const issuePlaceAr = record ? getExtra(record, "issue_place_ar") : "";
  const issuePlaceEn = record ? getExtra(record, "issue_place_en") : "";
  const officeNameAr = record ? getExtra(record, "office_name_ar") : "";
  const officeNameEn = record ? getExtra(record, "office_name_en") : "";
  const mrz1 = record ? getExtra(record, "mrz_line_1") : "";
  const mrz2 = record ? getExtra(record, "mrz_line_2") : "";
  const statusVal = (record?.status || "").trim();
  const isApproved = ["accepted", "approved", "active", "verified"].includes(
    statusVal.toLowerCase()
  );
  const statusBadge = statusVal || "Pending";

  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/kuwait?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(verifyUrl)}`
    : "";

  const faqs = [
    [
      "What is Kuwait electronic Visa (e-Visa)?",
      "An official travel authorization issued by the Ministry of Interior, State of Kuwait, allowing international travelers to enter electronically.",
    ],
    [
      "How can I verify or track my Kuwait visa?",
      "Enter your Passport Number, Visa Number, or MOI Reference Number in the inquiry form, or scan the QR code printed on the document.",
    ],
    [
      "How long is the Kuwait visa valid?",
      "Visa validity is printed directly on your document. Tourist and entry visas are typically valid for 30 to 90 days.",
    ],
    [
      "What happens if my visa expires?",
      "You must exit Kuwait prior to expiry or apply for a formal residency permit at the Residency Affairs Department.",
    ],
  ];

  return (
    <div className="kw-root">
      <style>{`
        .kw-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f1f5f9; color: #1e293b; line-height: 1.5; min-height: 100vh; display: flex; flex-direction: column; }
        .kw-nav { background: #fff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 100; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
        .kw-nav-in { max-width: 1140px; margin: 0 auto; padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .kw-brand { display: flex; align-items: center; gap: 10px; background: none; border: none; cursor: pointer; }
        .kw-brand img { width: 42px; height: 36px; }
        .kw-btxt { font-size: 19px; font-weight: 800; color: #0f4c81; }
        .kw-btxt span { color: #0284c7; }
        .kw-menu { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
        .kw-ml { background: none; border: none; color: #475569; font-size: 14px; font-weight: 600; cursor: pointer; }
        .kw-ml.active, .kw-ml:hover { color: #0f4c81; font-weight: 700; }
        .kw-lang { font-size: 13px; font-weight: 700; color: #0f4c81; background: #e0f2fe; padding: 6px 12px; border-radius: 6px; }
        .kw-portal { max-width: 1080px; margin: 0 auto; padding: 24px 16px; width: 100%; }
        .kw-hero { background: linear-gradient(rgba(15,76,129,.72), rgba(15,76,129,.86)), url('/images/kuwait/hero-banner.jpg') center/cover; border-radius: 14px; padding: 40px 26px; color: #fff; margin-bottom: 28px; text-align: center; }
        .kw-hero h1 { font-size: 28px; font-weight: 800; margin-bottom: 8px; }
        .kw-track { border-radius: 12px; padding: 20px; max-width: 680px; margin: 18px auto 0; background: #fff; color: #1e293b; text-align: left; }
        .kw-tform { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
        .kw-tinp { flex: 1; min-width: 220px; padding: 12px 14px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px; }
        .kw-tbtn { background: #0f4c81; color: #fff; border: none; border-radius: 8px; padding: 12px 24px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .kw-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-bottom: 34px; }
        .kw-sc { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; display: flex; align-items: center; gap: 14px; }
        .kw-sic { width: 44px; height: 44px; border-radius: 10px; background: #e0f2fe; display: flex; align-items: center; justify-content: center; font-size: 20px; }
        .kw-igrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; margin-bottom: 36px; }
        .kw-icard { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
        .kw-icard img { width: 100%; height: 140px; object-fit: cover; display: block; }
        .kw-bkw { background: linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.7)), url('/images/kuwait/learn-kuwait.jpg') center/cover; border-radius: 14px; padding: 44px 26px; color: #fff; text-align: center; margin-bottom: 36px; }
        .kw-faq { max-width: 800px; margin: 0 auto 36px; }
        .kw-fitem { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
        .kw-fq { padding: 14px 18px; font-size: 14.5px; font-weight: 700; color: #0f4c81; cursor: pointer; display: flex; justify-content: space-between; align-items: center; background: none; border: none; width: 100%; text-align: left; }
        .kw-fa { padding: 0 18px 14px; font-size: 13.5px; color: #475569; }
        .kw-appb { background: #e0f2fe; border-radius: 14px; padding: 24px 28px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .kw-main { flex: 1; padding: 28px 16px 48px; display: flex; justify-content: center; align-items: flex-start; }
        .kw-inq { background: #fff; width: 100%; max-width: 480px; border-radius: 12px; padding: 30px 26px; box-shadow: 0 4px 20px rgba(0,0,0,.06); border: 1px solid #e2e8f0; }
        .kw-inq h2 { font-size: 18px; font-weight: 700; color: #115e9b; margin-bottom: 22px; }
        .kw-lbl { display: block; font-size: 13.5px; font-weight: 500; color: #334155; margin-bottom: 6px; }
        .kw-finp { width: 100%; height: 46px; padding: 0 14px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px; margin-bottom: 16px; }
        .kw-fbtn { width: 100%; height: 48px; background: #0077e6; color: #fff; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; }
        .kw-err { background: #fee2e2; border: 1px solid #f87171; color: #b91c1c; padding: 12px 14px; border-radius: 8px; margin-bottom: 18px; font-size: 13.5px; font-weight: 600; }
        .kw-mob { width: 100%; max-width: 480px; margin: 0 auto; }
        .kw-tabs { background: #0b3459; border-radius: 12px 12px 0 0; display: flex; overflow: hidden; }
        .kw-tab { flex: 1; background: transparent; border: none; padding: 14px 10px; color: #cbd5e1; font-size: 14.5px; font-weight: 600; cursor: pointer; position: relative; }
        .kw-tab.active { color: #fff; font-weight: 700; }
        .kw-tab.active::after { content: ''; position: absolute; bottom: 0; left: 20%; width: 60%; height: 3px; background: #38bdf8; }
        .kw-panel { background: #edf2f7; padding: 16px 14px; border-radius: 0 0 12px 12px; border: 1px solid #cbd5e1; border-top: none; }
        .kw-dcard { background: #fff; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px; border: 1px solid #e2e8f0; }
        .kw-ch { font-size: 15px; font-weight: 800; color: #1a56db; text-align: center; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0; margin-bottom: 12px; }
        .kw-drow { padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
        .kw-drow:last-child { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
        .kw-g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .kw-badge { font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 20px; color: #fff; display: inline-block; }
        .kw-acts { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
        .kw-act { flex: 1; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; border: none; text-align: center; }
        .kw-sheet-wrap { max-width: 990px; width: 100%; margin: 0 auto; overflow-x: auto; }
        .kw-sheet { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px; }
        .kw-cv-wrap { width: 782px; height: 582px; margin: 0 auto 20px; position: relative; }
        .kw-cv { position: absolute; top: 0; left: 0; width: 977px; height: 727px; transform: scale(0.8); transform-origin: top left; background: #fff url('/images/kuwait/kuwait-evisa-bg.jpg') center / 977px 727px no-repeat; border: 1px solid #cbd5e1; overflow: hidden; }
        .kw-ov { position: absolute; white-space: nowrap; font-size: 16px; font-weight: 700; color: #000; }
        .kw-ov.lbl { color: #155592; }
        .kw-ov.ar { direction: rtl; font-family: Tahoma, Arial, sans-serif; }
        .kw-ov.mrz { font-family: "Courier New", monospace; font-size: 21px; letter-spacing: 3px; color: #111; }
        .kw-off { margin-top: 20px; border: 1.5px solid #94a3b8; border-radius: 6px; overflow: hidden; }
        .kw-off-h { background: #dbeafe; padding: 7px 18px; display: flex; justify-content: space-between; font-weight: 700; color: #1e3a8a; font-size: 13.5px; }
        .kw-stamps { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-top: 12px; }
        .kw-scard { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; min-height: 112px; }
        .kw-footer { background: #fff; border-top: 1px solid #e2e8f0; padding: 24px 20px; font-size: 13px; color: #64748b; margin-top: auto; }
        @media print { .kw-nav, .kw-acts, .kw-tabs, .kw-footer { display: none !important; } .kw-root { background: #fff; } .kw-sheet { border: none; padding: 0; } }
      `}</style>

      <header className="kw-nav">
        <div className="kw-nav-in">
          <button
            type="button"
            className="kw-brand"
            onClick={() => {
              setView("home");
              setSheetMode(false);
            }}
          >
            <img src="/images/kuwait/kuwait-visa-logo.svg" alt="Kuwait Visa" />
            <span className="kw-btxt">
              Kuwait <span>Visa</span>
            </span>
          </button>
          <div className="kw-menu">
            <button
              type="button"
              className={`kw-ml ${view === "home" ? "active" : ""}`}
              onClick={() => setView("home")}
            >
              Home
            </button>
            <button
              type="button"
              className={`kw-ml ${view === "inquiry" ? "active" : ""}`}
              onClick={() => {
                setView("inquiry");
                setSheetMode(false);
              }}
            >
              Verify
            </button>
            <button type="button" className="kw-ml" onClick={() => setView("inquiry")}>
              Track Application
            </button>
            <span className="kw-lang">العربية</span>
          </div>
        </div>
      </header>

      {view === "home" ? (
        <div className="kw-portal">
          <section className="kw-hero">
            <h1>Apply for your Kuwait Visa</h1>
            <p style={{ opacity: 0.9, fontSize: 15 }}>
              Welcome to the official electronic visa portal of the Ministry of Interior, State of
              Kuwait.
            </p>
            <div className="kw-track">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800, color: "#0f4c81" }}>
                <span>TRACK YOUR APPLICATION</span>
                <span style={{ fontSize: 12, color: "#0284c7" }}>OFFICIAL INQUIRY</span>
              </div>
              <form
                className="kw-tform"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = trackInput.trim();
                  if (!q) return;
                  setPassportNo(q);
                  setView("inquiry");
                  setSheetMode(true);
                  void runSearch({ q });
                }}
              >
                <input
                  className="kw-tinp"
                  placeholder="Enter Passport, Visa, or MOI Reference Number..."
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  required
                />
                <button type="submit" className="kw-tbtn">
                  Track Visa
                </button>
              </form>
            </div>
          </section>

          <section className="kw-stats">
            {[
              ["✈️", "Tourist Visa", "95 USD", "Up to 30 days valid stay"],
              ["🏢", "Business Visa", "74 USD", "Commercial delegations"],
              ["🏥", "Medical Visa", "25 USD", "Official medical treatment"],
              ["🎓", "Work & Study", "41 USD", "Domestic & work permits"],
            ].map(([ic, t, p, d]) => (
              <div key={t} className="kw-sc">
                <div className="kw-sic">{ic}</div>
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 700 }}>{t}</h4>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#0f4c81" }}>{p}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>{d}</div>
                </div>
              </div>
            ))}
          </section>

          <section className="kw-igrid">
            {[
              ["/images/kuwait/tourist.png", "Tourist Visa", "For leisure and tourism visits across Kuwait."],
              ["/images/kuwait/family.png", "Family / Private", "Designed for visiting relatives and sponsored dependents."],
              ["/images/kuwait/business.png", "Commercial Visa", "Facilitates corporate meetings and business delegations."],
              ["/images/kuwait/government.png", "Domestic Worker", "For domestic staff and specialized workers under approved offices."],
            ].map(([src, t, d]) => (
              <div key={t} className="kw-icard">
                <img src={src} alt={t} />
                <div style={{ padding: 14 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f4c81", marginBottom: 6 }}>
                    {t}
                  </h3>
                  <p style={{ fontSize: 13, color: "#475569" }}>{d}</p>
                </div>
              </div>
            ))}
          </section>

          <section className="kw-bkw">
            <h3 style={{ fontSize: 25, fontWeight: 800, marginBottom: 8 }}>
              Learn more about Kuwait...
            </h3>
            <p style={{ fontSize: 14, opacity: 0.9, marginBottom: 16 }}>
              Discover historical sites, heritage markets, Kuwait Towers, and vibrant hospitality.
            </p>
            <button
              type="button"
              onClick={() => setView("inquiry")}
              style={{
                background: "#fff",
                color: "#0f4c81",
                padding: "10px 22px",
                borderRadius: 6,
                border: "none",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Verify Visa
            </button>
          </section>

          <section className="kw-faq">
            <h2 style={{ textAlign: "center", fontSize: 23, fontWeight: 800, color: "#0f4c81", marginBottom: 18 }}>
              Frequently Asked Questions
            </h2>
            {faqs.map(([q, a], idx) => (
              <div key={q} className="kw-fitem">
                <button
                  type="button"
                  className="kw-fq"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                >
                  <span>{q}</span>
                  <span>{openFaq === idx ? "−" : "+"}</span>
                </button>
                {openFaq === idx && <div className="kw-fa">{a}</div>}
              </div>
            ))}
          </section>

          <section className="kw-appb">
            <div style={{ maxWidth: 500 }}>
              <h3 style={{ fontSize: 22, fontWeight: 800, color: "#0369a1", marginBottom: 6 }}>
                Download Kuwait Visa App
              </h3>
              <p style={{ fontSize: 14, color: "#0284c7", marginBottom: 14 }}>
                Instantly verify visas, scan QR codes, and receive real-time status updates.
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <img src="/images/kuwait/get-on-app-store.svg" alt="App Store" style={{ height: 36 }} />
                <img src="/images/kuwait/get-on-play-store.svg" alt="Google Play" style={{ height: 36 }} />
              </div>
            </div>
            <img src="/images/kuwait/mobile-screen.png" alt="Mobile App" style={{ maxHeight: 160 }} />
          </section>
        </div>
      ) : (
        <main className="kw-main">
          {!record ? (
            <div className="kw-inq">
              <h2>Fill the following information to retrieve the visa details</h2>
              {errorMsg && <div className="kw-err">{errorMsg}</div>}
              <form onSubmit={handleInquiry}>
                <label className="kw-lbl" htmlFor="kw-v">Visa Number</label>
                <input id="kw-v" className="kw-finp" placeholder="Enter your visa number" value={visaNo} onChange={(e) => setVisaNo(e.target.value)} />
                <label className="kw-lbl" htmlFor="kw-m">MOI Reference</label>
                <input id="kw-m" className="kw-finp" placeholder="Enter your MOI reference" value={moiRef} onChange={(e) => setMoiRef(e.target.value)} />
                <label className="kw-lbl" htmlFor="kw-p">Passport Number</label>
                <input id="kw-p" className="kw-finp" placeholder="Enter your passport number" value={passportNo} onChange={(e) => setPassportNo(e.target.value)} />
                <button type="submit" className="kw-fbtn" disabled={loading}>
                  {loading ? "Checking..." : "Inquiry"}
                </button>
              </form>
            </div>
          ) : sheetMode ? (
            <div className="kw-sheet-wrap">
              <div className="kw-acts" style={{ marginBottom: 14 }}>
                <button type="button" className="kw-act" style={{ background: "#0284c7", color: "#fff" }} onClick={() => setSheetMode(false)}>
                  Card Details View
                </button>
                <button type="button" className="kw-act" style={{ background: "#0f4c81", color: "#fff" }} onClick={() => window.print()}>
                  Print / Save PDF
                </button>
                <button type="button" className="kw-act" style={{ background: "#e2e8f0", color: "#334155" }} onClick={() => { setRecord(null); setSheetMode(false); }}>
                  New Inquiry
                </button>
              </div>
              <div className="kw-sheet">
                <img src="/images/kuwait/kuwait-doc-header.jpg" alt="Kuwait Official Header" style={{ width: "100%", marginBottom: 16, borderRadius: 4 }} />
                <div className="kw-cv-wrap">
                  <div className="kw-cv">
                    <div className="kw-ov" style={{ top: 48, left: 32, fontSize: 20, fontWeight: 800, color: "#164676" }}>STATE OF KUWAIT</div>
                    <div className="kw-ov" style={{ top: 48, left: 294, fontSize: 20, fontWeight: 800, color: "#164676" }}>eVISA</div>
                    <div className="kw-ov ar" style={{ top: 40, right: 226, fontSize: 22, color: "#164676" }}>تأشيرة إلكترونية</div>
                    <div className="kw-ov ar" style={{ top: 38, right: 38, fontSize: 24, color: "#164676" }}>دولة الكويت</div>
                    <div className="kw-ov lbl" style={{ top: 113, left: 240 }}>Visa Type</div>
                    <div className="kw-ov lbl ar" style={{ top: 111, left: 337 }}>نوع التأشيرة</div>
                    <div className="kw-ov ar" style={{ top: 146, left: 243 }}>{visaTypeAr}</div>
                    <div className="kw-ov" style={{ top: 172, left: 242, fontSize: 15 }}>{visaTypeEn}</div>
                    <div className="kw-ov lbl" style={{ top: 191, left: 242 }}>Expiry Date</div>
                    <div className="kw-ov lbl ar" style={{ top: 190, left: 357 }}>تاريخ الإنتهاء</div>
                    <div className="kw-ov" style={{ top: 222, left: 243, fontSize: 17 }}>{expiryDate}</div>
                    <div className="kw-ov lbl" style={{ top: 270, left: 241 }}>Nationality</div>
                    <div className="kw-ov lbl ar" style={{ top: 268, right: 329 }}>الجنسية</div>
                    <div className="kw-ov ar" style={{ top: 298, right: 330, fontSize: 17 }}>{nationalityAr}</div>
                    <div className="kw-ov" style={{ top: 326, left: 241 }}>{nationalityEn}</div>
                    <div className="kw-ov lbl" style={{ top: 352, left: 241, fontSize: 15 }}>Sex</div>
                    <div className="kw-ov lbl ar" style={{ top: 350, left: 284, fontSize: 15 }}>النوع</div>
                    <div className="kw-ov" style={{ top: 372, left: 243, fontSize: 15 }}>{sexRaw}</div>
                    <div className="kw-ov ar" style={{ top: 370, left: 284 }}>{sexAr}</div>
                    <div className="kw-ov lbl" style={{ top: 457, left: 241 }}>Occupation</div>
                    <div className="kw-ov lbl ar" style={{ top: 455, left: 360 }}>المهنة</div>
                    <div className="kw-ov ar" style={{ top: 483, left: 243, fontSize: 18 }}>{occupationAr}</div>
                    <div className="kw-ov" style={{ top: 516, left: 243, fontSize: 15 }}>{occupationEn}</div>
                    <div className="kw-ov lbl" style={{ top: 114, right: 132 }}>Visa Number</div>
                    <div className="kw-ov lbl ar" style={{ top: 112, right: 38 }}>رقم التأشيرة</div>
                    <div className="kw-ov" style={{ top: 144, right: 38, fontSize: 18 }}>{visaNumber}</div>
                    <div className="kw-ov lbl" style={{ top: 190, right: 142 }}>Issue Date</div>
                    <div className="kw-ov lbl ar" style={{ top: 189, right: 38 }}>تاريخ الإصدار</div>
                    <div className="kw-ov" style={{ top: 222, right: 38, fontSize: 17 }}>{issueDate}</div>
                    <div className="kw-ov lbl" style={{ top: 263, right: 122 }}>Reference</div>
                    <div className="kw-ov lbl ar" style={{ top: 262, right: 38 }}>رقم المرجع</div>
                    <div className="kw-ov" style={{ top: 296, right: 38, fontSize: 18 }}>{referenceNo}</div>
                    <div className="kw-ov lbl" style={{ top: 341, right: 99 }}>Name</div>
                    <div className="kw-ov lbl ar" style={{ top: 340, right: 38 }}>الإسم</div>
                    <div className="kw-ov ar" style={{ top: 366, right: 38, fontSize: 17 }}>{nameAr}</div>
                    <div className="kw-ov" style={{ top: 400, right: 38, fontSize: 15 }}>{nameEn}</div>
                    <div className="kw-ov lbl" style={{ top: 452, right: 127 }}>Birth Date</div>
                    <div className="kw-ov lbl ar" style={{ top: 449, right: 38 }}>تاريخ الميلاد</div>
                    <div className="kw-ov" style={{ top: 480, right: 38, fontSize: 18 }}>{birthDate}</div>
                    <div className="kw-ov lbl ar" style={{ top: 342, left: 78 }}>رقم الجواز</div>
                    <div className="kw-ov lbl" style={{ top: 370, left: 70 }}>Passport No.</div>
                    <div className="kw-ov" style={{ top: 399, left: 75, fontSize: 19, fontWeight: 800 }}>{recPassport}</div>
                    <div className="kw-ov ar" style={{ top: 422, left: 104, fontSize: 17 }}>{passportTypeAr}</div>
                    <div className="kw-ov" style={{ top: 446, left: 81, fontSize: 13 }}>{passportIssue}</div>
                    <div className="kw-ov" style={{ top: 466, left: 81, fontSize: 13 }}>{passportExpiry}</div>
                    {qrUrl && <img src={qrUrl} alt="QR" style={{ position: "absolute", top: 491, left: 60, width: 127, height: 126 }} />}
                    <div className="kw-ov lbl" style={{ top: 533, right: 77 }}>Sponsor</div>
                    <div className="kw-ov lbl ar" style={{ top: 531, right: 38 }}>الكفيل</div>
                    <div className="kw-ov ar" style={{ top: 562, right: 35, fontSize: 17 }}>{sponsorAr}</div>
                    <div className="kw-ov" style={{ top: 597, left: 243 }}>{sponsorEn}</div>
                    <div className="kw-ov mrz" style={{ top: 642, left: 57 }}>{mrz1}</div>
                    <div className="kw-ov mrz" style={{ top: 673, left: 60 }}>{mrz2}</div>
                  </div>
                </div>
                <div className="kw-off">
                  <div className="kw-off-h">
                    <span>For Official Use</span>
                    <span style={{ direction: "rtl" }}>للإستعمال الرسمي</span>
                  </div>
                  <div style={{ padding: 14 }}>
                    <div style={{ textAlign: "right", marginBottom: 10 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e3a8a" }}>Issue Place · جهة الإصدار</div>
                      <div style={{ fontSize: 14, fontWeight: 700, direction: "rtl" }}>{issuePlaceAr || "-"}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 600 }}>{issuePlaceEn || "-"}</div>
                    </div>
                    <div style={{ textAlign: "right", marginBottom: 10 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e3a8a" }}>Office Name · اسم المكتب</div>
                      <div style={{ fontSize: 14, fontWeight: 700, direction: "rtl" }}>{officeNameAr || "-"}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 600 }}>{officeNameEn || "-"}</div>
                    </div>
                    <div className="kw-stamps">
                      <div className="kw-scard">
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700 }}>
                          <span>Instructions</span>
                          <span style={{ direction: "rtl" }}>تعليمات</span>
                        </div>
                        {qrUrl && <div style={{ textAlign: "center", paddingTop: 8 }}><img src={qrUrl} alt="QR" style={{ width: 72, height: 72 }} /></div>}
                      </div>
                      <div className="kw-scard">
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700 }}>
                          <span>Exit Stamp</span>
                          <span style={{ direction: "rtl" }}>ختم الخروج</span>
                        </div>
                      </div>
                      <div className="kw-scard">
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700 }}>
                          <span>Entry Stamp</span>
                          <span style={{ direction: "rtl" }}>ختم الدخول</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style={{ borderTop: "1px solid #e2e8f0", padding: "8px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", flexWrap: "wrap", gap: 8 }}>
                    <img src="/images/kuwait/moi-official-logos.png" alt="MOI Logos" style={{ height: 26 }} />
                    <div style={{ fontSize: 11, color: "#475569", textAlign: "right" }}>
                      Use Ministry of Interior&apos;s Apps to verify this document
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="kw-mob">
              <div className="kw-tabs">
                <button type="button" className={`kw-tab ${tab === "details" ? "active" : ""}`} onClick={() => setTab("details")}>
                  Details
                </button>
                <button type="button" className={`kw-tab ${tab === "qrcode" ? "active" : ""}`} onClick={() => setTab("qrcode")}>
                  QR Code
                </button>
              </div>
              {tab === "details" ? (
                <div className="kw-panel">
                  <div className="kw-dcard">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <div>
                        {hasValue(visaNumber) && (
                          <>
                            <div style={{ fontSize: 12, color: "#64748b" }}>Visa Number:</div>
                            <div style={{ fontSize: 17, fontWeight: 800, color: "#1a56db" }}>{visaNumber}</div>
                          </>
                        )}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 12, color: "#64748b" }}>Visa Status</div>
                        <span className="kw-badge" style={{ background: isApproved ? "#10b981" : "#f59e0b" }}>{statusBadge}</span>
                      </div>
                    </div>
                    {hasValue(visaTypeEn) && <div style={{ fontSize: 13.5, marginBottom: 4 }}><strong>Visa Type : </strong><span style={{ color: "#1a56db", fontWeight: 700 }}>{visaTypeEn}</span></div>}
                    {hasValue(issuePlaceAr || issuePlaceEn) && <div style={{ fontSize: 13.5, marginBottom: 4 }}><strong>Place of Issue : </strong>{issuePlaceAr || issuePlaceEn}</div>}
                    {(hasValue(issueDate) || hasValue(expiryDate)) && (
                      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed #e2e8f0", paddingTop: 10, marginTop: 10 }}>
                        <div>
                          {hasValue(issueDate) && (
                            <>
                              <div style={{ fontSize: 12, color: "#64748b" }}>Date of Issue</div>
                              <div style={{ fontSize: 15, fontWeight: 800, color: "#1a56db" }}>{issueDate}</div>
                            </>
                          )}
                        </div>
                        <div style={{ textAlign: "right" }}>
                          {hasValue(expiryDate) && (
                            <>
                              <div style={{ fontSize: 12, color: "#64748b" }}>Date of Expiry</div>
                              <div style={{ fontSize: 15, fontWeight: 800, color: "#1a56db" }}>{expiryDate}</div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="kw-dcard">
                    <div className="kw-ch">Visa Holder Details</div>
                    {hasValue(nameEn) && <div className="kw-drow"><div style={{ fontSize: 12, color: "#64748b" }}>Full Name</div><div style={{ fontWeight: 700 }}>{nameEn}</div></div>}
                    {hasValue(referenceNo) && <div className="kw-drow"><div style={{ fontSize: 12, color: "#64748b" }}>MOI Reference</div><div style={{ fontWeight: 700 }}>{referenceNo}</div></div>}
                    {hasValue(occupationEn) && <div className="kw-drow"><div style={{ fontSize: 12, color: "#64748b" }}>Occupation</div><div style={{ fontWeight: 700 }}>{occupationEn}</div></div>}
                    {(hasValue(nationalityEn) || hasValue(sexDisplay)) && (
                      <div className="kw-drow kw-g2">
                        <div>{hasValue(nationalityEn) && <><div style={{ fontSize: 12, color: "#64748b" }}>Nationality</div><div style={{ fontWeight: 700 }}>{nationalityEn}</div></>}</div>
                        <div style={{ textAlign: "right" }}>{hasValue(sexDisplay) && <><div style={{ fontSize: 12, color: "#64748b" }}>Gender</div><div style={{ fontWeight: 700 }}>{sexDisplay}</div></>}</div>
                      </div>
                    )}
                    {(hasValue(recPassport) || hasValue(birthDate)) && (
                      <div className="kw-drow kw-g2">
                        <div>{hasValue(recPassport) && <><div style={{ fontSize: 12, color: "#64748b" }}>Passport No</div><div style={{ fontWeight: 700 }}>{recPassport}</div></>}</div>
                        <div style={{ textAlign: "right" }}>{hasValue(birthDate) && <><div style={{ fontSize: 12, color: "#64748b" }}>Date Of Birth</div><div style={{ fontWeight: 700 }}>{birthDate}</div></>}</div>
                      </div>
                    )}
                    {hasValue(passportExpiry) && <div className="kw-drow"><div style={{ fontSize: 12, color: "#64748b" }}>Passport Expiry</div><div style={{ fontWeight: 700 }}>{passportExpiry}</div></div>}
                  </div>

                  {hasValue(sponsorAr || sponsorEn) && (
                    <div className="kw-dcard">
                      <div className="kw-ch">Employer / Sponsor Details</div>
                      <div className="kw-drow"><div style={{ fontSize: 12, color: "#64748b" }}>Sponsor Name</div><div style={{ fontWeight: 700, direction: sponsorAr ? "rtl" : "ltr" }}>{sponsorAr || sponsorEn}</div></div>
                    </div>
                  )}

                  <div className="kw-acts">
                    <button type="button" className="kw-act" style={{ background: "#0f4c81", color: "#fff" }} onClick={() => setSheetMode(true)}>
                      Official Sheet
                    </button>
                    <button type="button" className="kw-act" style={{ background: "#fff", color: "#334155", border: "1.5px solid #cbd5e1" }} onClick={() => window.print()}>
                      Print
                    </button>
                    <button type="button" className="kw-act" style={{ background: "#fff", color: "#334155", border: "1.5px solid #cbd5e1" }} onClick={() => setRecord(null)}>
                      New Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <div className="kw-panel">
                  <div className="kw-dcard" style={{ textAlign: "center", padding: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f4c81", marginBottom: 6 }}>Electronic Visa QR Code</h3>
                    <p style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>State of Kuwait &mdash; Ministry of Interior</p>
                    {qrUrl && <img src={qrUrl} alt="QR Code" style={{ width: 200, height: 200, margin: "0 auto" }} />}
                    <div style={{ background: "#f1f5f9", borderRadius: 8, padding: 12, fontSize: 13, textAlign: "left", marginTop: 14 }}>
                      <div><strong>Visa Number:</strong> {visaNumber || "-"}</div>
                      <div><strong>Passport Number:</strong> {recPassport || "-"}</div>
                      <div><strong>Holder:</strong> {nameEn || "-"}</div>
                    </div>
                  </div>
                  <div className="kw-acts">
                    <button type="button" className="kw-act" style={{ background: "#0f4c81", color: "#fff" }} onClick={() => setTab("details")}>
                      &larr; Back to Details
                    </button>
                    <button type="button" className="kw-act" style={{ background: "#fff", color: "#334155", border: "1.5px solid #cbd5e1" }} onClick={() => setRecord(null)}>
                      New Inquiry
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      <footer className="kw-footer">
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/images/kuwait/kuwait-visa-logo.svg" alt="Kuwait Visa" style={{ height: 30 }} />
            <div>
              <div style={{ fontWeight: 700, color: "#0f4c81" }}>State of Kuwait &mdash; Ministry of Interior</div>
              <div style={{ fontSize: 11.5 }}>General Department of Residency Affairs &amp; Electronic Services</div>
            </div>
          </div>
          <div>&copy; {new Date().getFullYear()} State of Kuwait. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

export function KuwaitVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <KuwaitVerifyInner {...props} />
    </Suspense>
  );
}
