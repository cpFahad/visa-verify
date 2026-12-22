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

function fmtDate(d: string): string {
  const s = d.trim();
  if (!s) return "";
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return s;
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${dt.getFullYear()}`;
}

function EdbMauritiusVerifyInner({
  categorySlug = "mauritius-work-permit",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "search">("home");
  const [passportNo, setPassportNo] = useState("");
  const [issuedDate, setIssuedDate] = useState("");
  const [permitHolder, setPermitHolder] = useState("");
  const [headerSearch, setHeaderSearch] = useState("");
  const [heroSearch, setHeroSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string; passport?: string }) {
    setView("search");
    setLoading(true);
    setSearched(true);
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
      }
    } catch {
      setRecord(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p =
      searchParams.get("passport_number") ||
      searchParams.get("passport") ||
      searchParams.get("permit_number") ||
      searchParams.get("wp") ||
      searchParams.get("q") ||
      "";
    if (id) {
      void runSearch({ id });
    } else if (p) {
      setPassportNo(p);
      setHeaderSearch(p);
      void runSearch({ q: p });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = passportNo.trim() || permitHolder.trim();
    if (!key) return;
    void runSearch({ q: key });
  };

  const handleClear = () => {
    setPassportNo("");
    setIssuedDate("");
    setPermitHolder("");
    setSearched(false);
    setRecord(null);
  };

  const wpNumber = record
    ? getExtra(record, "wpNumber", "wp_number") || record.visaNumber || passportNo
    : "";
  const titlePfx = record ? getExtra(record, "title") : "";
  const fullName = record
    ? getExtra(record, "fullName", "full_name") || record.fullName || ""
    : "";
  let surname = record ? getExtra(record, "surname").toUpperCase() : "";
  let firstName = record ? getExtra(record, "firstName", "first_name") : "";
  if (!surname && !firstName && fullName.includes(" ")) {
    const idx = fullName.indexOf(" ");
    surname = fullName.slice(0, idx).toUpperCase();
    firstName = fullName.slice(idx + 1);
  } else if (!firstName) {
    firstName = fullName;
  }

  const nationality = record
    ? getExtra(record, "nationality") || record.nationality || ""
    : "";
  const passport = record
    ? getExtra(record, "passportNumber", "passport_number") ||
      record.passportNumber ||
      ""
    : "";
  const dob = record ? getExtra(record, "dob", "date_of_birth") : "";
  const gender = record ? getExtra(record, "gender", "sex") || "Male" : "";
  const occupation = record
    ? getExtra(record, "occupation", "position", "job_title")
    : "";
  const companyName = record
    ? getExtra(record, "companyName", "company_name", "employer")
    : "";
  const validityFrom = record
    ? getExtra(record, "validityFrom", "validity_from") || record.issueDate || ""
    : "";
  const validityTo = record
    ? getExtra(record, "validityTo", "validity_to") || record.expireDate || ""
    : "";
  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const isExpired = Boolean(
    validityTo &&
      !Number.isNaN(new Date(validityTo).getTime()) &&
      new Date(validityTo).getTime() < Date.now()
  );

  return (
    <div className="edb-root">
      <style>{`
        .edb-root { font-family: 'Open Sans', Arial, Helvetica, sans-serif; font-size: 14px; background: #f4f6f8; color: #222; min-height: 100vh; display: flex; flex-direction: column; line-height: 1.5; }
        .edb-header { background: #fff; border-bottom: 1px solid #d8dde3; position: relative; z-index: 100; }
        .edb-header-top { display: flex; align-items: center; justify-content: space-between; max-width: 1220px; margin: 0 auto; padding: 8px 24px; gap: 16px; }
        .edb-logo img { height: 62px; width: auto; display: block; object-fit: contain; cursor: pointer; }
        .edb-brand { flex: 1; text-align: center; font-size: 20px; font-weight: 700; color: #2a3542; }
        .edb-actions { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
        .edb-hsearch { position: relative; display: flex; align-items: center; }
        .edb-hsearch input { border: 1px solid #c9d0d8; border-radius: 3px; padding: 6px 32px 6px 12px; font-size: 13px; color: #444; min-width: 175px; height: 32px; outline: none; background: #fff; }
        .edb-hsearch button { position: absolute; right: 8px; background: none; border: none; cursor: pointer; color: #88929d; display: flex; }
        .edb-hbtn { font-size: 13px; font-weight: 700; color: #0b72b9; background: none; border: none; cursor: pointer; }
        .edb-nav { background: #fff; border-top: 1px solid #e7ecf0; box-shadow: 0 2px 4px rgba(0,0,0,0.03); }
        .edb-nav-in { max-width: 1220px; margin: 0 auto; padding: 0 20px; display: flex; overflow-x: auto; }
        .edb-nav-btn { display: flex; align-items: center; gap: 7px; padding: 12px 20px; font-size: 13.5px; font-weight: 600; color: #445160; border: none; border-bottom: 3px solid transparent; background: transparent; cursor: pointer; white-space: nowrap; }
        .edb-nav-btn.active { color: #0b72b9; border-bottom-color: #0b72b9; font-weight: 700; }
        .edb-hero { position: relative; background: linear-gradient(180deg, #f5b433 0%, #ebb028 100%); padding: 42px 20px 52px; overflow: hidden; text-align: center; border-bottom: 1px solid #dca020; }
        .edb-hero-bg { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 960px; height: 100%; background: url('/images/edbmauritius/hero-polygons.png') center bottom / 720px auto no-repeat; opacity: .95; pointer-events: none; }
        .edb-hero-c { position: relative; z-index: 2; max-width: 820px; margin: 0 auto; }
        .edb-hero-t { color: #fff; font-size: 27px; font-weight: 400; margin-bottom: 24px; text-shadow: 0 1px 3px rgba(0,0,0,.12); }
        .edb-cta { display: inline-block; background: #0b72b9; color: #fff; font-size: 14px; font-weight: 600; padding: 10px 24px; border-radius: 4px; border: none; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,.18); margin-bottom: 34px; }
        .edb-hsearchbox { display: flex; max-width: 540px; margin: 0 auto; background: #fff; border-radius: 4px; box-shadow: 0 3px 10px rgba(0,0,0,.15); overflow: hidden; }
        .edb-hsearchbox input { flex: 1; height: 42px; border: none; padding: 0 16px; font-size: 13.5px; outline: none; }
        .edb-hsearchbox button { background: #0b72b9; color: #fff; border: none; padding: 0 24px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .edb-banner { padding: 16px 20px 0; }
        .edb-banner-in { max-width: 1220px; margin: 0 auto; }
        .edb-wf { position: relative; width: 100%; height: 290px; border-radius: 2px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.08); background: #111; }
        .edb-wf img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .edb-wf-ov { position: absolute; top: 0; left: 0; width: 100%; padding: 24px 28px; background: linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 100%); }
        .edb-wf-ov h2 { color: #fff; font-size: 22px; font-weight: 700; text-shadow: 0 2px 6px rgba(0,0,0,.85); }
        .edb-cards-sec { padding: 16px 20px 48px; }
        .edb-cards { max-width: 1220px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .edb-card { padding: 26px 22px; border-radius: 2px; min-height: 230px; color: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.08); display: flex; flex-direction: column; cursor: pointer; border: none; text-align: left; }
        .edb-card h3 { font-size: 22px; font-weight: 500; margin-bottom: 14px; }
        .edb-card p, .edb-card li { font-size: 13px; line-height: 1.6; opacity: .95; list-style: none; margin-bottom: 10px; }
        .edb-new { background: #e53935; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 2px; margin-left: 8px; }
        .edb-smain { flex: 1; padding: 32px 20px 48px; }
        .edb-scont { max-width: 860px; margin: 0 auto; }
        .edb-scard { background: #fff; border: 1px solid #dcdcdc; border-radius: 4px; padding: 24px 28px; margin-bottom: 24px; box-shadow: 0 1px 4px rgba(0,0,0,.04); }
        .edb-stitle { font-size: 17px; font-weight: 700; color: #2a3542; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #edf1f5; }
        .edb-field { margin-bottom: 18px; }
        .edb-label { display: block; font-size: 13.5px; font-weight: 600; color: #333; margin-bottom: 6px; }
        .edb-input { width: 100%; height: 40px; padding: 8px 12px; font-size: 13.5px; border: 1px solid #c8c8c8; border-radius: 4px; outline: none; background: #fff; }
        .edb-input:focus { border-color: #1a4fa3; box-shadow: 0 0 0 2px rgba(26,79,163,.12); }
        .edb-btnwrap { display: flex; align-items: center; gap: 12px; margin-top: 22px; }
        .edb-sbtn { height: 38px; padding: 0 24px; background: #fff; border: 1px solid #c4c4c4; border-radius: 4px; font-size: 13.5px; font-weight: 600; color: #555; cursor: pointer; }
        .edb-sbtn:hover { background: #f3f5f8; border-color: #999; color: #111; }
        .edb-rbtn { font-size: 13px; color: #666; text-decoration: underline; background: none; border: none; cursor: pointer; }
        .edb-alert { background: #fff; border: 1px solid #fed7aa; border-left: 4px solid #f97316; border-radius: 4px; padding: 24px 20px; text-align: center; margin-top: 20px; }
        .edb-pcard { background: #fff; border: 1px solid #c8c8c8; border-radius: 4px; overflow: hidden; margin-top: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
        .edb-phead { background: #1a4fa3; color: #fff; padding: 11px 18px; text-align: center; font-weight: 700; font-size: 15px; }
        .edb-pmeta { display: flex; justify-content: space-between; align-items: center; padding: 9px 18px; border-bottom: 1px solid #e0e0e0; font-size: 13px; flex-wrap: wrap; gap: 6px; background: #f8f9fa; }
        .edb-pbody { padding: 20px 22px; }
        .edb-toprow { display: flex; gap: 20px; margin-bottom: 12px; align-items: flex-start; flex-wrap: wrap; }
        .edb-pcol { flex: 1; min-width: 200px; }
        .edb-prow { font-size: 13.5px; margin-bottom: 10px; line-height: 1.5; }
        .edb-fl { font-weight: 700; color: #1a4fa3; }
        .edb-photo { width: 112px; height: 136px; object-fit: cover; border: 1px solid #bbb; border-radius: 3px; }
        .edb-nophoto { width: 112px; height: 136px; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #888; font-size: 12px; }
        .edb-twocol { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; }
        .edb-cond-h { font-weight: 700; font-size: 13.5px; margin: 16px 0 8px; color: #1a4fa3; border-bottom: 1px solid #eee; padding-bottom: 4px; }
        .edb-cond-l { padding-left: 18px; font-size: 12.5px; color: #333; line-height: 1.65; }
        .edb-cond-l li { margin-bottom: 6px; }
        .edb-stamp { margin-top: 16px; background: #f0fdf4; border: 1px solid #86efac; color: #166534; padding: 10px 14px; border-radius: 4px; font-weight: 700; font-size: 13px; text-align: center; }
        .edb-footer { background: #383838; color: #d1d5db; font-size: 13px; margin-top: auto; border-top: 1px solid #4a4a4a; }
        .edb-fmain { padding: 36px 24px 28px; }
        .edb-fcont { max-width: 1220px; margin: 0 auto; display: flex; align-items: flex-start; gap: 36px; }
        .edb-fcols { flex: 1; display: grid; grid-template-columns: repeat(5, minmax(120px, 1fr)); gap: 20px; }
        .edb-fcols h4 { color: #fff; font-size: 13.5px; font-weight: 700; margin-bottom: 12px; }
        .edb-fcols li { list-style: none; margin-bottom: 7px; color: #a3abb7; font-size: 12.5px; }
        .edb-help { background: #303030; border-top: 1px solid #444; border-bottom: 1px solid #444; padding: 10px 24px; font-size: 13px; color: #c9cdd4; }
        .edb-sec { background: #242424; font-size: 11.5px; font-weight: 600; color: #a0a6af; text-align: center; padding: 12px 24px 14px; }
        @media (max-width: 980px) { .edb-cards { grid-template-columns: repeat(2, 1fr); } .edb-fcols { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 680px) { .edb-header-top { flex-wrap: wrap; } .edb-brand { order: 2; flex: 100%; text-align: left; font-size: 16px; } .edb-cards, .edb-twocol, .edb-fcols { grid-template-columns: 1fr; } .edb-fcont { flex-direction: column; } .edb-hsearchbox { flex-direction: column; } .edb-hsearchbox button { height: 38px; } }
        @media print { .edb-header, .edb-scard, .edb-footer { display: none !important; } .edb-smain { padding: 0; background: #fff; } .edb-pcard { box-shadow: none; border: 1px solid #333; margin: 0; } }
      `}</style>

      <header className="edb-header">
        <div className="edb-header-top">
          <div className="edb-logo" onClick={() => setView("home")}>
            <img src="/images/edbmauritius/logo.png" alt="Republic of Mauritius" />
          </div>
          <div className="edb-brand">Mauritius Business Licensing Platform</div>
          <div className="edb-actions">
            <form
              className="edb-hsearch"
              onSubmit={(e) => {
                e.preventDefault();
                if (headerSearch.trim()) {
                  setPassportNo(headerSearch.trim());
                  void runSearch({ q: headerSearch.trim() });
                }
              }}
            >
              <input
                type="text"
                placeholder="Search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
              />
              <button type="submit" aria-label="Search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </form>
            <button type="button" className="edb-hbtn" onClick={() => setView("search")}>
              REGISTER
            </button>
            <button type="button" className="edb-hbtn" onClick={() => setView("search")}>
              LOGIN
            </button>
          </div>
        </div>
        <nav className="edb-nav">
          <div className="edb-nav-in">
            <button
              type="button"
              className={`edb-nav-btn ${view === "home" ? "active" : ""}`}
              onClick={() => setView("home")}
            >
              Home
            </button>
            <button type="button" className="edb-nav-btn" onClick={() => setView("home")}>
              Licensing
            </button>
            <button
              type="button"
              className={`edb-nav-btn ${view === "search" ? "active" : ""}`}
              onClick={() => setView("search")}
            >
              Search Permits
            </button>
            <button type="button" className="edb-nav-btn" onClick={() => setView("home")}>
              News
            </button>
            <button type="button" className="edb-nav-btn" onClick={() => setView("home")}>
              FAQ&apos;s &amp; Notices
            </button>
          </div>
        </nav>
      </header>

      {view === "home" ? (
        <main style={{ flex: 1 }}>
          <section className="edb-hero">
            <div className="edb-hero-bg" />
            <div className="edb-hero-c">
              <h1 className="edb-hero-t">
                Welcome to the National Electronic Licensing System of Mauritius
              </h1>
              <div>
                <button type="button" className="edb-cta" onClick={() => setView("search")}>
                  Apply for Permit
                </button>
              </div>
              <form
                className="edb-hsearchbox"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = heroSearch.trim();
                  setPassportNo(q);
                  if (q) void runSearch({ q });
                  else setView("search");
                }}
              >
                <input
                  type="text"
                  placeholder="Search licensing platform"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                />
                <button type="submit">Search</button>
              </form>
            </div>
          </section>

          <section className="edb-banner">
            <div className="edb-banner-in">
              <div className="edb-wf">
                <img
                  src="/images/edbmauritius/waterfront-night.jpg"
                  alt="Mauritius Business Licensing Platform Waterfront"
                />
                <div className="edb-wf-ov">
                  <h2>Mauritius Business Licensing Platform</h2>
                </div>
              </div>
            </div>
          </section>

          <section className="edb-cards-sec">
            <div className="edb-cards">
              <button
                type="button"
                className="edb-card"
                style={{ background: "#e65a4c" }}
                onClick={() => setView("search")}
              >
                <h3>Agencies</h3>
                <p>Browse permits by agency</p>
              </button>
              <button
                type="button"
                className="edb-card"
                style={{ background: "#515d7c" }}
                onClick={() => setView("search")}
              >
                <h3>Permits</h3>
                <p>Browse permits by category</p>
              </button>
              <div className="edb-card" style={{ background: "#f3b73e", cursor: "default" }}>
                <h3>News</h3>
                <ul>
                  <li>Morcellement Board</li>
                  <li>News &amp; Events</li>
                </ul>
              </div>
              <div className="edb-card" style={{ background: "#249576", cursor: "default" }}>
                <h3>Notices</h3>
                <ul>
                  <li>Supported Browsers</li>
                  <li>
                    Protect your account <span className="edb-new">NEW</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      ) : (
        <main className="edb-smain">
          <div className="edb-scont">
            <section className="edb-scard">
              <h2 className="edb-stitle">Search Work Permits</h2>
              <form onSubmit={handleSearchSubmit}>
                <div className="edb-field">
                  <label className="edb-label" htmlFor="edb-passport">
                    Passport Number
                  </label>
                  <input
                    id="edb-passport"
                    type="text"
                    className="edb-input"
                    placeholder="Insert the passport number"
                    value={passportNo}
                    onChange={(e) => setPassportNo(e.target.value)}
                  />
                </div>
                <div className="edb-field">
                  <label className="edb-label" htmlFor="edb-date">
                    Issued Date
                  </label>
                  <input
                    id="edb-date"
                    type="date"
                    className="edb-input"
                    value={issuedDate}
                    onChange={(e) => setIssuedDate(e.target.value)}
                  />
                </div>
                <div className="edb-field">
                  <label className="edb-label" htmlFor="edb-holder">
                    Permit Holder
                  </label>
                  <input
                    id="edb-holder"
                    type="text"
                    className="edb-input"
                    placeholder="Insert the permit holder name."
                    value={permitHolder}
                    onChange={(e) => setPermitHolder(e.target.value)}
                  />
                </div>
                <div className="edb-btnwrap">
                  <button type="submit" className="edb-sbtn" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                  </button>
                  <button type="button" className="edb-rbtn" onClick={handleClear}>
                    Clear
                  </button>
                </div>
              </form>
            </section>

            {searched && !loading && !record && (
              <div className="edb-alert">
                <div style={{ fontSize: 34, marginBottom: 8 }}>&#9888;&#65039;</div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: "#c2410c", marginBottom: 6 }}>
                  Permit Not Found
                </h3>
                <p style={{ fontSize: 13.5, color: "#4b5563", marginBottom: 6 }}>
                  No work permit record was found for the details provided.
                </p>
                <p style={{ fontSize: 12.5, color: "#6b7280" }}>
                  Please verify the permit number, date, or holder name and try again.
                </p>
              </div>
            )}

            {record && (
              <div className="edb-pcard">
                <div className="edb-phead">Ministry of Labour and Industrial Relations</div>
                <div className="edb-pmeta">
                  <span>
                    Permit Number:&nbsp;<strong>{wpNumber}</strong>
                  </span>
                  <span>
                    Status:{" "}
                    <strong style={{ color: isExpired ? "#dc2626" : "#16a34a" }}>
                      {isExpired ? "Expired" : "Active"}
                    </strong>
                  </span>
                </div>
                <div className="edb-pbody">
                  <div className="edb-toprow">
                    <div className="edb-pcol">
                      {surname ? (
                        <>
                          <div className="edb-prow">
                            <span className="edb-fl">Surname:</span>&nbsp;{surname}
                          </div>
                          <div className="edb-prow">
                            <span className="edb-fl">First Name:</span>&nbsp;{firstName}
                          </div>
                        </>
                      ) : (
                        <div className="edb-prow">
                          <span className="edb-fl">Full Name:</span>&nbsp;
                          {`${titlePfx ? `${titlePfx} ` : ""}${fullName}`}
                        </div>
                      )}
                      <div className="edb-prow">
                        <span className="edb-fl">Nationality:</span>&nbsp;{nationality}
                      </div>
                    </div>
                    <div>
                      {photoUrl ? (
                        <img className="edb-photo" src={photoUrl} alt="Applicant" />
                      ) : (
                        <div className="edb-nophoto">No Photo</div>
                      )}
                    </div>
                  </div>
                  <div className="edb-prow">
                    <span className="edb-fl">Name of Employer:</span>&nbsp;{companyName}
                  </div>
                  <div className="edb-prow">
                    <span className="edb-fl">Post Held:</span>&nbsp;{occupation}
                  </div>
                  <div className="edb-twocol">
                    <div className="edb-prow">
                      <span className="edb-fl">Passport Number:</span>&nbsp;{passport}
                    </div>
                    {dob && (
                      <div className="edb-prow">
                        <span className="edb-fl">Date of Birth:</span>&nbsp;{fmtDate(dob)}
                      </div>
                    )}
                  </div>
                  <div className="edb-twocol">
                    <div className="edb-prow">
                      <span className="edb-fl">Gender:</span>&nbsp;{gender}
                    </div>
                    <div className="edb-prow">
                      <span className="edb-fl">Validity:</span>&nbsp;From{" "}
                      <strong>{fmtDate(validityFrom)}</strong> To{" "}
                      <strong>{fmtDate(validityTo)}</strong>
                    </div>
                  </div>
                  <div className="edb-cond-h">Conditions:</div>
                  <ol className="edb-cond-l">
                    <li>This permit is valid for the period indicated above.</li>
                    <li>This permit is personal to the holder and is not transferable.</li>
                    <li>
                      The holder is NOT permitted to seek or accept alternative employment while in
                      Mauritius or to engage in any trade, art or gainful occupation.
                    </li>
                    <li>
                      This permit shall be kept by the holder and produced to any authorised person
                      on demand or within three days after demand at such Police Station as may be
                      specified by the authorised person at the time of the demand.
                    </li>
                    <li>
                      The Minister for Employment may, at any time, vary or cancel this permit.
                    </li>
                    <li>
                      In the event of any change of circumstances affecting the accuracy of
                      particulars submitted at the time of applying for this permit, the holder
                      shall, within fifteen days, notify particulars of such change to the Minister
                      for Employment.
                    </li>
                  </ol>
                  {!isExpired && (
                    <div className="edb-stamp">
                      &#10004; Verified Official Electronic Work Permit &mdash; Republic of Mauritius
                    </div>
                  )}
                  <div style={{ marginTop: 14, textAlign: "right" }}>
                    <button type="button" className="edb-sbtn" onClick={() => window.print()}>
                      Print / Save PDF
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      <footer className="edb-footer">
        <div className="edb-fmain">
          <div className="edb-fcont">
            <img
              src="/images/edbmauritius/msecb-badge.png"
              alt="ISO/IEC 27001:2022 MSECB Certified"
              style={{ width: 96, height: "auto", borderRadius: 4 }}
            />
            <div className="edb-fcols">
              <div>
                <h4>Government Directory</h4>
                <ul>
                  <li>Ministries</li>
                  <li>Departments</li>
                  <li>Parastatal Organisations</li>
                  <li>Other Bodies</li>
                </ul>
              </div>
              <div>
                <h4>Legislations</h4>
                <ul>
                  <li>Justice &amp; Defence</li>
                </ul>
              </div>
              <div>
                <h4>Explore Mauritius</h4>
                <ul>
                  <li>History</li>
                </ul>
              </div>
              <div>
                <h4>Media</h4>
                <ul>
                  <li>Communiqu&eacute;s</li>
                </ul>
              </div>
              <div>
                <h4>Other links</h4>
                <ul>
                  <li>News</li>
                  <li>E Services</li>
                  <li>ISMS Policy</li>
                  <li>Terms of Use</li>
                  <li>Privacy Policy</li>
                  <li>Contact Us</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="edb-help">
          <div style={{ maxWidth: 1220, margin: "0 auto" }}>
            Helpdesk Contact: <strong style={{ color: "#64b5f6" }}>Click Here</strong>
          </div>
        </div>
        <div className="edb-sec">
          Security Notice: You are accessing the official website of the National E-Licensing portal
          at <span style={{ color: "#cfd4dc" }}>https://business.edbmauritius.org</span>. Report any
          suspicious link/message to{" "}
          <span style={{ color: "#cfd4dc" }}>nels@edbmauritius.org</span>.
        </div>
      </footer>
    </div>
  );
}

export function EdbMauritiusVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <EdbMauritiusVerifyInner {...props} />
    </Suspense>
  );
}
