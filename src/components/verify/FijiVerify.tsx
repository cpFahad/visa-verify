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

function FijiVerifyInner({ categorySlug = "fiji-visa" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "verify">("home");
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
    setView("verify");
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
        setErrorMessage(json?.message || "No matching Fiji work permit record found.");
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q =
      searchParams.get("permit_number") ||
      searchParams.get("passport") ||
      searchParams.get("q") ||
      searchParams.get("search") ||
      "";
    if (id) void runSearch({ id });
    else if (q) {
      setSearchValue(q);
      void runSearch({ q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchValue.trim()) return;
    void runSearch({ q: searchValue.trim() });
  };

  const fullName = record ? record.fullName || getExtra(record, "full_name") : "";
  const nationality = record ? record.nationality || getExtra(record, "nationality") : "";
  const dob = record ? getExtra(record, "birthday", "date_of_birth", "dob") : "";
  const passportNumber = record ? record.passportNumber || "" : "";
  const permitNumber = record ? record.visaNumber || "" : "";
  const refNumber = record ? record.refNumber || "" : "";
  const permitType = record ? record.visaType || "" : "";
  const issuedDate = record ? record.issueDate || "" : "";
  const expiryDate = record ? record.expireDate || "" : "";
  const validityPeriod = record
    ? getExtra(record, "validity_period") ||
      `${issuedDate}${expiryDate ? ` - ${expiryDate}` : ""}`
    : "";
  const printedDate = record
    ? getExtra(record, "printed_date") || new Date().toISOString().slice(0, 10)
    : "";
  const position = record ? getExtra(record, "position", "purpose_of_visa") : "";
  const organization = record ? getExtra(record, "organization", "company_name") : "";
  const issueFee = record ? getExtra(record, "issue_free", "issue_fee") || "$180.00" : "";
  const immigrationFee = record
    ? getExtra(record, "immigration_free", "bank_bond_fee") || "$3270.00"
    : "";
  const email = record
    ? getExtra(record, "email") || "immigration@govnet.gov.fj"
    : "immigration@govnet.gov.fj";
  const website = record
    ? getExtra(record, "website") || "immigration.gov.fj"
    : "immigration.gov.fj";
  const letterNo = refNumber || "12A";
  const letterDate = issuedDate || printedDate;

  return (
    <div className="fj-root">
      <style>{`
        .fj-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #2b2b2b; background: #f8f9fa; min-height: 100vh; display: flex; flex-direction: column; }
        .fj-header { background: #fff url('/images/fiji/Header-1.svg') center/cover; border-bottom: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,.05); }
        .fj-header-in { max-width: 1200px; margin: 0 auto; padding: 15px 20px; display: flex; align-items: center; justify-content: space-between; gap: 30px; flex-wrap: wrap; }
        .fj-logo { display: flex; align-items: center; gap: 15px; background: none; border: none; cursor: pointer; text-align: left; }
        .fj-logo img { width: 70px; height: 70px; object-fit: contain; }
        .fj-logo-text { border-left: 1px solid #000; padding-left: 20px; font-size: 24px; font-weight: 700; line-height: 1.2; color: #000; }
        .fj-hsearch input { width: 200px; padding: 10px 15px; border: 1px solid #000; border-radius: 5px; font-size: 14px; }
        .fj-navbg { background: #101b3b; }
        .fj-nav { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; padding: 0 12px; }
        .fj-nav-links { display: flex; flex-wrap: wrap; }
        .fj-nav-btn { color: #fff; background: transparent; border: none; padding: 14px 18px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .fj-nav-btn:hover, .fj-nav-btn.active { background: #304ffe; }
        .fj-hero { background: linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.5)), url('/images/fiji/Fiji-Immigration-and-passport-services.jpg') center/cover no-repeat; min-height: 380px; display: flex; align-items: center; padding: 80px 20px; color: #fff; }
        .fj-hero-in { max-width: 1200px; margin: 0 auto; width: 100%; }
        .fj-crumb { font-size: 15px; font-weight: 600; margin-bottom: 24px; }
        .fj-hero h1 { font-size: 52px; font-weight: 800; line-height: 1.2; text-shadow: 2px 2px 8px rgba(0,0,0,.4); }
        .fj-main-sec { background: #fff; padding: 30px 20px 0; }
        .fj-main-in { max-width: 1200px; margin: 0 auto; }
        .fj-main-in h2 { font-size: 28px; font-weight: 700; color: #1a1a1a; margin-bottom: 20px; }
        .fj-main-in p { font-size: 17px; line-height: 1.7; color: #333; margin-bottom: 50px; }
        .fj-cards-sec { background: #e8eef3; padding: 50px 20px 70px; }
        .fj-cards { max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 400px)); gap: 35px; }
        .fj-card { background: #fff; padding: 45px 35px; border: 1px solid #1a1a1a; text-align: left; cursor: pointer; color: #1a1a1a; }
        .fj-card:hover { background: linear-gradient(135deg, #4169E1 0%, #1E3A8A 100%); color: #fff; }
        .fj-card h3 { font-size: 26px; font-weight: 700; margin-bottom: 18px; }
        .fj-card p { font-size: 16px; line-height: 1.7; opacity: .95; }
        .fj-search-wrap { max-width: 780px; margin: 40px auto; background: #fff; padding: 32px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,.1); }
        .fj-search-wrap h1 { font-size: 24px; color: #1a237e; margin-bottom: 10px; }
        .fj-search-form { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
        .fj-search-form input { flex: 1; min-width: 220px; padding: 12px 14px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 14px; }
        .fj-search-form button { padding: 12px 26px; background: #1a237e; color: #fff; border: none; border-radius: 4px; font-weight: 700; cursor: pointer; }
        .fj-alert { max-width: 780px; margin: 16px auto; background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; padding: 14px 18px; border-radius: 6px; font-weight: 600; }
        .fj-actions { max-width: 820px; margin: 20px auto 0; display: flex; gap: 10px; padding: 0 12px; }
        .fj-btn { padding: 9px 18px; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 13px; color: #fff; }
        .fj-pages-scroll { overflow-x: auto; padding: 16px 12px 40px; }
        .fj-page { width: 210mm; min-height: 297mm; background: #fff; margin: 0 auto 24px; padding: 16mm 18mm; box-shadow: 0 6px 24px rgba(0,0,0,.14); position: relative; color: #111; font-family: Arial, Helvetica, sans-serif; }
        .fj-emblem { text-align: center; margin-bottom: 12px; }
        .fj-ministry { text-align: center; font-size: 22px; font-weight: 700; color: #111; margin-bottom: 18px; }
        .fj-issued { font-size: 13px; margin-bottom: 18px; }
        .fj-sal { font-size: 13.5px; margin-bottom: 12px; }
        .fj-body { font-size: 13.5px; margin-bottom: 18px; line-height: 1.5; }
        .fj-tbl { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
        .fj-tbl th { background: #1a237e; color: #fff; padding: 8px 10px; text-align: left; border: 1px solid #1a237e; }
        .fj-tbl td { padding: 9px 10px; border: 1px solid #cbd5e1; }
        .fj-notice { font-size: 12.5px; margin-bottom: 10px; line-height: 1.5; }
        .fj-notice a { color: #1d4ed8; }
        .fj-print-note { text-align: center; font-weight: 800; font-size: 13px; margin: 18px 0 10px; letter-spacing: .5px; }
        .fj-auth { font-size: 12.5px; margin: 12px 0; }
        .fj-seal { margin: 12px 0; }
        .fj-sign { font-size: 12.5px; line-height: 1.5; margin-bottom: 14px; }
        .fj-fband { position: absolute; left: 18mm; right: 18mm; bottom: 14mm; border-top: 1px solid #cbd5e1; padding-top: 10px; text-align: center; }
        .fj-auto { font-size: 11px; color: #475569; margin-bottom: 8px; }
        .fj-contact { background: #0d2b52; color: #fff; padding: 10px 14px; font-size: 11.5px; }
        .p2-crest { text-align: center; margin-bottom: 14px; }
        .p2-crest img { width: 82px; height: auto; }
        .p2-legal { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 14px; }
        .p2-grid { display: flex; justify-content: space-between; gap: 20px; font-size: 13px; white-space: pre-line; margin: 14px 0 20px; }
        .p2-subj { font-weight: 700; text-decoration: underline; margin: 12px 0; font-size: 13.5px; }
        .p2-para { font-size: 13px; line-height: 1.6; margin-bottom: 12px; }
        .p2-cond { padding-left: 24px; font-size: 13px; margin-bottom: 12px; }
        .p2-fee { width: 100%; border-collapse: collapse; margin: 12px 0 18px; font-size: 13px; }
        .p2-fee td { padding: 5px 4px; }
        .p2-sign img { height: 74px; width: auto; margin: 12px 0; }
        .p2-footer { margin-top: 26px; border-top: 2px solid #1a237e; padding-top: 10px; text-align: center; font-size: 11.5px; color: #334155; }
        .fj-footer { background: #1a237e; color: #fff; margin-top: auto; }
        .fj-footer-in { max-width: 1200px; margin: 0 auto; padding: 48px 20px 28px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 36px; }
        .fj-footer h3 { font-size: 18px; margin-bottom: 14px; color: #00b0ff; }
        .fj-footer li { list-style: none; font-size: 14px; line-height: 2; }
        @media (max-width: 768px) { .fj-hero h1 { font-size: 32px; } .fj-logo-text { font-size: 18px; padding-left: 12px; } }
        @media print { .fj-header, .fj-navbg, .fj-actions, .fj-footer { display: none !important; } .fj-pages-scroll { padding: 0; overflow: visible; } .fj-page { box-shadow: none; margin: 0; page-break-after: always; } .fj-page:last-child { page-break-after: avoid; } }
      `}</style>

      <header className="fj-header">
        <div className="fj-header-in">
          <button type="button" className="fj-logo" onClick={() => setView("home")}>
            <img src="/images/fiji/fiji-logo.png" alt="Fiji Immigration Logo" />
            <div className="fj-logo-text">
              Ministry of <br /> Immigration - Fiji
            </div>
          </button>
          <div className="fj-hsearch">
            <input type="text" placeholder="Search Website" readOnly />
          </div>
        </div>
      </header>

      <div className="fj-navbg">
        <nav className="fj-nav">
          <div className="fj-nav-links">
            <button
              type="button"
              className={`fj-nav-btn ${view === "home" ? "active" : ""}`}
              onClick={() => setView("home")}
            >
              Home
            </button>
            <button
              type="button"
              className={`fj-nav-btn ${view === "verify" ? "active" : ""}`}
              onClick={() => setView("verify")}
            >
              Verify Work Permit
            </button>
            <button type="button" className="fj-nav-btn" onClick={() => setView("home")}>
              Travel Requirements
            </button>
            <button type="button" className="fj-nav-btn" onClick={() => setView("home")}>
              About Us
            </button>
            <button type="button" className="fj-nav-btn" onClick={() => setView("home")}>
              Media
            </button>
            <button type="button" className="fj-nav-btn" onClick={() => setView("home")}>
              Contact Us
            </button>
          </div>
        </nav>
      </div>

      {view === "home" ? (
        <main style={{ flex: 1 }}>
          <section className="fj-hero">
            <div className="fj-hero-in">
              <div className="fj-crumb">HOME &#10132; MY IMMIGRATION STATUS</div>
              <h1>My Immigration Status</h1>
            </div>
          </section>
          <section className="fj-main-sec">
            <div className="fj-main-in">
              <h2>How To Check On My Status</h2>
              <p>
                You can check or search your legal status and other important information and find
                out more information on uplifting your PI Status.
              </p>
            </div>
          </section>
          <section className="fj-cards-sec">
            <div className="fj-cards">
              <button type="button" className="fj-card" onClick={() => setView("verify")}>
                <h3>Uplift of PI Status</h3>
                <p>
                  Navigate the PI Uplift Application process seamlessly with our comprehensive
                  application guide.
                </p>
              </button>
              <button type="button" className="fj-card" onClick={() => setView("verify")}>
                <h3>Immigration Status Search</h3>
                <p>
                  Initiate the process to obtain your Search or Clearance Letter effortlessly
                  through our streamlined application system.
                </p>
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main style={{ flex: 1, padding: "10px 12px" }}>
          {!record ? (
            <>
              <div className="fj-search-wrap">
                <h1>Work Permit Verification Service</h1>
                <p style={{ color: "#475569", fontSize: 14 }}>
                  Enter the permit number, passport number, or reference number to verify a Fiji
                  work permit
                </p>
                <form className="fj-search-form" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    placeholder="Enter permit number, passport number, or reference number"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    required
                  />
                  <button type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                  </button>
                </form>
              </div>
              {searched && !loading && errorMessage && (
                <div className="fj-alert">{errorMessage}</div>
              )}
            </>
          ) : (
            <>
              <div className="fj-actions">
                <button
                  type="button"
                  className="fj-btn"
                  style={{ background: "#334155" }}
                  onClick={() => {
                    setRecord(null);
                    setSearched(false);
                  }}
                >
                  &#8592; Search Again
                </button>
                <button
                  type="button"
                  className="fj-btn"
                  style={{ background: "#2563eb" }}
                  onClick={() => window.print()}
                >
                  &#128438; Print / Save PDF
                </button>
              </div>

              <div className="fj-pages-scroll">
                <div className="fj-page">
                  <div className="fj-emblem">
                    <img
                      src="/images/fiji/fiji-logo.png"
                      alt="Fiji Logo"
                      style={{ width: 90, height: "auto" }}
                    />
                  </div>
                  <div className="fj-ministry">Ministry of Immigration</div>
                  <div className="fj-issued">
                    Issued Date: <strong>{issuedDate}</strong>
                  </div>
                  <div className="fj-sal">Dear Applicant</div>
                  <div className="fj-body">
                    The Fiji Immigration Department is pleased to advise that your application for
                    Work Permit has been approved.
                  </div>

                  <table className="fj-tbl">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Nationality</th>
                        <th>D.O.B</th>
                        <th>Passport No</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{fullName}</td>
                        <td>{nationality}</td>
                        <td>{dob}</td>
                        <td>{passportNumber}</td>
                      </tr>
                    </tbody>
                  </table>

                  <table className="fj-tbl">
                    <thead>
                      <tr>
                        <th style={{ width: "32%" }}>
                          Permit No<br />
                          <span style={{ fontWeight: 500, fontSize: 11 }}>Reference No</span>
                        </th>
                        <th style={{ width: "28%" }}>Permit Type</th>
                        <th style={{ width: "40%" }}>Validity Period</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          {permitNumber}
                          <br />
                          <span style={{ color: "#555", fontSize: 11.5 }}>{refNumber}</span>
                        </td>
                        <td>{permitType}</td>
                        <td>{validityPeriod}</td>
                      </tr>
                    </tbody>
                  </table>

                  <table className="fj-tbl">
                    <thead>
                      <tr>
                        <th>Employed as</th>
                        <th>Organization</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{position}</td>
                        <td>{organization}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="fj-notice">
                    No further extension will be granted after this approval.
                  </div>
                  <div className="fj-notice">
                    For Further inquiries please contact the department{" "}
                    <a href={`mailto:${email}`}>{email}</a> or visit the website{" "}
                    <a href="#top">{website}</a>
                  </div>
                  <div className="fj-print-note">PRINT THIS DOCUMENT WHEN TRAVELING</div>
                  <div className="fj-auth">
                    This notification grants the issuance of permit under the authority of&nbsp;:
                  </div>
                  <div className="fj-seal">
                    <img
                      src="/images/fiji/fifian.png"
                      alt="Fiji Seal"
                      style={{ width: 110, height: "auto" }}
                    />
                  </div>
                  <div className="fj-sign">
                    <strong>Director</strong>
                    <br />
                    Fiji immigration Department
                    <br />
                    Ministry of Home Affairs and Immigration
                  </div>
                  <div className="fj-issued">
                    Printed Date: <strong>{printedDate}</strong>
                  </div>
                  <div className="fj-fband">
                    <div className="fj-auto">
                      This is an electronically generated document and does not require a manual
                      signature or seal.
                    </div>
                    <div className="fj-contact">
                      <div style={{ marginBottom: 6 }}>
                        P.O. Box 2224, Government Building, Suva, Republic of Fiji
                      </div>
                      Phone: 3312622 &nbsp;|&nbsp; Fax: 3301653 &nbsp;|&nbsp; Email:{" "}
                      <span style={{ color: "#82b5e8" }}>{email}</span> &nbsp;|&nbsp; Web:{" "}
                      <span style={{ color: "#82b5e8" }}>{website}</span>
                    </div>
                  </div>
                </div>

                <div className="fj-page">
                  <div className="p2-crest">
                    <img src="/images/fiji/fiji-logo.png" alt="Fiji Immigration Logo" />
                  </div>
                  <div className="p2-legal">
                    <div>Immigration Act 2003</div>
                    <div>
                      <strong>No: {letterNo}</strong>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 14 }}>{letterDate}</div>
                  <div className="p2-grid">
                    <div>
                      {"Director\nFiji immigration Department\nMinistry of Home Affairs and Immigration"}
                    </div>
                    <div>
                      {`Permit No: ${permitNumber}/${refNumber}\nPassport No: ${passportNumber}`}
                    </div>
                  </div>
                  <div className="fj-sal">Dear Sir/Madam,</div>
                  <div className="p2-subj">Re: Application for Work Permit &ndash; {fullName}</div>
                  <div className="p2-para">
                    I am pleased to be advised that your application for work permit lodged in
                    respect of the above name has lasted for three (02) years with the conditions
                    below:
                  </div>
                  <ul className="p2-cond">
                    <li>Local understudy to be trained</li>
                    <li>Employment contract to include all non-negotiable clauses.</li>
                  </ul>
                  <div className="p2-para">
                    This approval is subject to the attached prescribed Terms and Conditions of the
                    permit.
                  </div>
                  <div className="p2-para">
                    Please have the two (2) copies of the Terms and Conditions signed and a copy
                    returned to this office together with the following to facilitate the issue of
                    the permit:
                  </div>
                  <table className="p2-fee">
                    <tbody>
                      <tr>
                        <td>&bull;&nbsp;&nbsp;Issue Fees</td>
                        <td>-</td>
                        <td>{issueFee}</td>
                      </tr>
                      <tr>
                        <td>&bull;&nbsp;&nbsp;Fiji Immigration Cash/Bank Bond (Refundable)</td>
                        <td>-</td>
                        <td>{immigrationFee}</td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="p2-para">
                    Please note that payment of bond and issue fees must be done by SEPARATE bank
                    cheques ONLY. Issue fees can also be paid in cash. Company/personal cheques
                    will NOT be accepted.
                  </div>
                  <div className="p2-para">
                    Also note that this approval will expire on the lapse of forty-two (42) days
                    from the date of this letter if the above requirements are not complied with.
                  </div>
                  <div className="p2-sign">
                    <img src="/images/fiji/fiji-signicher.png" alt="Fijian Immigration Seal" />
                  </div>
                  <div className="p2-footer">
                    <div>P.O. Box 2224, Government Building, Suva, Republic of Fiji</div>
                    <div>
                      Phone: 3312622 | Fax: 3301653 | Email: {email} | Web: {website}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      )}

      <footer className="fj-footer">
        <div className="fj-footer-in">
          <div>
            <h3>Ministry of Immigration - Fiji</h3>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, marginBottom: 12 }}>
              We offer a range of visas to help those who can contribute to Fiji, visit, work,
              study, live or invest here.
            </p>
            <div style={{ fontSize: 13 }}>
              <div>40 Robertson Rd, Suva</div>
              <div>+679 331 2622</div>
              <div style={{ color: "#00b0ff" }}>imm-passport@govnet.gov.fj</div>
            </div>
          </div>
          <div>
            <h3>Quick Links</h3>
            <ul>
              <li>&#9656; About Us</li>
              <li>&#9656; FAQs</li>
              <li>&#9656; Privacy Policy</li>
              <li>&#9656; Contact Us</li>
            </ul>
          </div>
          <div>
            <h3>Travel Requirements</h3>
            <ul>
              <li>&#9656; Entering Fiji</li>
              <li>&#9656; Departing Fiji</li>
              <li>&#9656; VISA Exempted Countries</li>
              <li>&#9656; Forms &amp; Fees</li>
            </ul>
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,.15)",
            padding: 18,
            textAlign: "center",
            fontSize: 13,
            color: "#b0bec5",
          }}
        >
          &copy; {new Date().getFullYear()} Ministry of Immigration - Fiji. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export function FijiVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <FijiVerifyInner {...props} />
    </Suspense>
  );
}
