"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";
import {
  BmetsebaAuthScreen,
  type BmetUser,
} from "@/components/bmet/BmetsebaAuthScreen";

interface VerifyRecord {
  _id: string;
  visaNumber?: string;
  refNumber?: string;
  fullName?: string;
  fatherName?: string;
  motherName?: string;
  birthday?: string;
  gender?: string;
  passportNumber?: string;
  issueDate?: string;
  expireDate?: string;
  nationality?: string;
  applicantImage?: { url?: string };
  extraData?: Record<string, unknown>;
}

function pick(
  rec: VerifyRecord,
  keys: string[],
  extraKeys: string[] = []
): string {
  const ex = rec.extraData || {};
  for (const k of extraKeys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  for (const k of keys) {
    const val = (rec as unknown as Record<string, unknown>)[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function formatClearanceDate(raw: string): string {
  const s = (raw || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) {
    const [dPart, tPart] = s.split("T");
    return `${dPart.replace(/-/g, "/")} ${tPart.slice(0, 5)}`;
  }
  return s.replace(/[\s-]+/g, "/");
}

function extractPathClearanceId(): string {
  if (typeof window === "undefined") return "";
  const pathname = window.location.pathname || "";
  const m =
    pathname.match(/\/ec-card\/verify(?:\/([^/?#]+))?\/?$/i) ||
    pathname.match(/\/verify\.php\/([^/?#]+)\/?$/i);
  if (m && m[1]) {
    const val = decodeURIComponent(m[1]).trim();
    const lower = val.toLowerCase();
    if (
      val &&
      lower !== "verify.php" &&
      lower !== "index.php" &&
      lower !== "bmet-card"
    ) {
      return val;
    }
  }
  return "";
}

function BmetVerifyInner({
  categorySlug = "bmet-card",
  initialClearanceId = "",
}: {
  categorySlug?: string;
  initialClearanceId?: string;
}) {
  const searchParams = useSearchParams();
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<BmetUser | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  function getUrlLookup() {
    const id = (searchParams.get("id") || "").trim();
    const q = (
      searchParams.get("clearance_id") ||
      searchParams.get("clearance") ||
      searchParams.get("ec_no") ||
      searchParams.get("c_id") ||
      searchParams.get("passport") ||
      searchParams.get("passport_number") ||
      searchParams.get("bmet_id") ||
      searchParams.get("bmet") ||
      searchParams.get("q") ||
      initialClearanceId ||
      extractPathClearanceId() ||
      ""
    ).trim();
    return { id, q };
  }

  async function runSearch(params: { id?: string; q?: string }) {
    setLoading(true);
    setError("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (res.status === 401 && data.requireLogin) {
        setUser(null);
        setRecord(null);
        return;
      }
      if (!res.ok || !data.ok || !data.record) {
        setError("No BMET Emigration Clearance record found.");
        return;
      }
      setRecord(data.record);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/bmet/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setRecord(null);
    setError("");
  }

  useEffect(() => {
    let alive = true;
    fetch("/api/bmet/auth/me", { cache: "no-store" })
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (d?.ok && d.user) {
          setUser(d.user);
          const { id, q } = getUrlLookup();
          if (id || q) {
            setQuery(q);
            runSearch({ id, q });
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setAuthChecking(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3f4f6",
          color: "#4b5563",
          fontFamily: "Inter, -apple-system, sans-serif",
          fontSize: 14,
        }}
      >
        Loading Bmetseba...
      </div>
    );
  }

  if (!user) {
    return (
      <BmetsebaAuthScreen
        onAuthenticated={(authedUser) => {
          setUser(authedUser);
          const { id, q } = getUrlLookup();
          if (id || q) {
            setQuery(q);
            runSearch({ id, q });
          }
        }}
      />
    );
  }

  const workerName = record ? pick(record, ["fullName"], ["worker_name"]) : "";
  const clearanceId = record ? pick(record, ["refNumber"], ["clearance_id"]) : "";
  const clearanceDate = record
    ? formatClearanceDate(pick(record, ["issueDate"], ["clearance_date"]))
    : "";
  const birthDate = record ? pick(record, ["birthday"], ["birth_date"]) : "";
  const bloodGroup = record ? pick(record, [], ["blood_group"]) : "";
  const passportNo = record
    ? pick(record, ["passportNumber"], ["passport_number"])
    : "";
  const passportIssue = record ? pick(record, [], ["passport_issue_date"]) : "";
  const passportExpire = record
    ? pick(record, ["expireDate"], ["passport_expire_date"])
    : "";
  const visaNo = record ? pick(record, [], ["visa_no"]) : "";
  const visaIssue = record ? pick(record, [], ["visa_issue_date"]) : "";
  const visaExpire = record ? pick(record, [], ["visa_expire_date"]) : "";
  const referralNo = record ? pick(record, [], ["referral_no"]) : "";
  const employer = record ? pick(record, [], ["employer"]) : "";
  const country = record
    ? pick(record, ["nationality"], ["destination_country"])
    : "";

  // Section 2: Recruiting Agency
  const agencyName = record ? pick(record, [], ["agency_name"]) : "";
  const rlId = record ? pick(record, [], ["rl_id"]) : "";
  const agencyPhone = record ? pick(record, [], ["agency_phone"]) : "";

  // Section 3: BMET Registration
  const bmetId = record ? pick(record, ["visaNumber"], ["bmet_id"]) : "";
  const gender = record ? pick(record, ["gender"], ["gender"]) : "";
  const nidNumber = record ? pick(record, [], ["nid_number"]) : "";

  // Section 5: Permanent Address
  const houseRoad = record ? pick(record, [], ["address_house_road"]) : "";
  const postOffice = record ? pick(record, [], ["address_post_office"]) : "";
  const policeStation = record
    ? pick(record, [], ["address_police_station"])
    : "";
  const upazila = record ? pick(record, [], ["address_upazila"]) : "";
  const district = record ? pick(record, [], ["address_district"]) : "";
  const division = record ? pick(record, [], ["address_division"]) : "";

  // Section 6: Emergency Contact
  const emergencyName = record
    ? pick(record, [], ["emergency_name"]) ||
      pick(record, ["motherName"], ["mother_name"])
    : "";
  const emergencyRel = record ? pick(record, [], ["emergency_relation"]) : "";
  const emergencyMob = record ? pick(record, [], ["emergency_mobile"]) : "";
  const emergencyAddr = record ? pick(record, [], ["emergency_address"]) : "";
  const photoUrl = record?.applicantImage?.url || "";

  const Section = ({
    title,
    rows,
  }: {
    title: string;
    rows: [string, string][];
  }) => {
    const visible = rows.filter(([, val]) => hasValue(val));
    if (visible.length === 0) return null;
    return (
      <div className="bmet-section-block">
        <div className="bmet-section-header-bar">
          <span className="bmet-section-title">{title}</span>
          <div className="bmet-section-badges-right">
            <div className="bmet-badge-circle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/bmet/imagebd.png" alt="BD" />
            </div>
            <div className="bmet-badge-circle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/bmet/imagebmet.png" alt="BMET" />
            </div>
          </div>
        </div>
        <div className="bmet-section-card">
          <table className="bmet-info-table">
            <tbody>
              {visible.map(([lbl, val]) => (
                <tr key={lbl}>
                  <td className="bmet-col-lbl">{lbl}</td>
                  <td className="bmet-col-val">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const mainRows = (
    [
      ["Birth Date", birthDate],
      ["Blood Group", bloodGroup],
      ["Passport No", passportNo],
      ["Passport Issue Date", passportIssue],
      ["Passport Expire Date", passportExpire],
      ["Visa No", visaNo],
      ["Visa Issue Date", visaIssue],
      ["Visa Expire Date", visaExpire],
      ["Referral No", referralNo],
      ["Employer", employer],
      ["Country", country],
    ] as [string, string][]
  ).filter(([, val]) => hasValue(val));

  return (
    <div className="bmet-body">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Tiro+Bangla&family=PT+Serif:wght@400;700&display=swap');

        .bmet-body,
        .bmet-body * {
          box-sizing: border-box;
        }

        .bmet-body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #ffffff;
          color: #111827;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          -webkit-font-smoothing: antialiased;
          margin: 0;
          padding: 0;
        }

        .bmet-main-container {
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
        }

        /* ── TOP HEADER BANNER ── */
        .bmet-top-header-banner {
          background: #ffffff;
          padding: 10px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
        }

        .bmet-header-emblem-left {
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .bmet-header-emblem-left img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .bmet-header-titles-center {
          text-align: center;
          flex: 1;
          padding: 0 8px;
          line-height: 1.25;
        }

        .bmet-header-title-bn1 {
          font-size: 14.5px;
          font-weight: 700;
          color: #0b7c3e;
          font-family: 'Tiro Bangla', 'SolaimanLipi', serif, sans-serif;
          letter-spacing: -0.1px;
        }

        .bmet-header-title-bn2 {
          font-size: 12px;
          font-weight: 600;
          color: #a81c3c;
          font-family: 'Tiro Bangla', 'SolaimanLipi', serif, sans-serif;
          margin-top: 2px;
        }

        .bmet-header-emblem-right {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .bmet-header-emblem-right img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        /* ── SECTION 1: EMIGRATION CLEARANCE MAIN CARD ── */
        .bmet-clearance-card {
          background: #f4f5fa;
          border-radius: 0 0 6px 6px;
          padding: 16px 25px 30px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .bmet-card-heading-bn {
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
          font-family: 'Tiro Bangla', 'SolaimanLipi', serif, sans-serif;
          text-align: center;
        }

        .bmet-card-heading-en {
          font-size: 13.5px;
          font-weight: 600;
          color: #1e293b;
          font-family: 'PT Serif', Georgia, serif;
          text-align: center;
          margin-top: 2px;
          margin-bottom: 12px;
        }

        .bmet-worker-photo-wrap {
          width: 118px;
          height: 118px;
          border-radius: 100px;
          overflow: hidden;
          z-index: 100;
          background: #f8fafc;
          margin-bottom: 10px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        }

        .bmet-worker-photo-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .bmet-banner2 {
          background: #ffffff;
          padding: 60px 14px 10px;
          width: 100%;
          max-width: 440px;
          margin-top: -60px;
        }

        .bmet-worker-name-text {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          font-family: 'PT Serif', Georgia, serif;
          text-align: center;
          letter-spacing: 0.2px;
          text-transform: uppercase;
          margin-bottom: 4px;
        }

        .bmet-ec-meta-line {
          font-size: 12px;
          color: #475569;
          text-align: center;
          line-height: 1.35;
        }

        .bmet-ec-meta-line strong {
          font-weight: 700;
          color: #0f172a;
        }

        /* ── TABLE STYLING ── */
        .bmet-info-table-wrap {
          width: 100%;
          margin-top: 14px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          overflow: hidden;
        }

        .bmet-info-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }

        .bmet-info-table tr {
          border-bottom: 1px solid #edf2f7;
        }

        .bmet-info-table tr:last-child {
          border-bottom: none;
        }

        .bmet-info-table td.bmet-col-lbl {
          width: 44%;
          padding: 6.5px 12px;
          color: #475569;
          font-weight: 400;
          border-right: 1px solid #edf2f7;
          background: #ffffff;
          vertical-align: middle;
        }

        .bmet-info-table td.bmet-col-val {
          width: 56%;
          padding: 6.5px 12px;
          color: #000000;
          font-weight: 700;
          background: #ffffff;
          vertical-align: middle;
          word-break: break-word;
        }

        /* ── REPEATING SECTIONS: 2, 3, 4, 5, 6 ── */
        .bmet-section-block {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        .bmet-section-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 10px 10px;
          background: #ffffff;
        }

        .bmet-section-title {
          font-size: 14.5px;
          font-weight: 700;
          color: #0d8240;
          letter-spacing: -0.1px;
        }

        .bmet-section-badges-right {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .bmet-badge-circle {
          width: 60px;
          height: 60px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bmet-badge-circle img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .bmet-section-card {
          background: #f4f5fa;
          border-radius: 0 0 6px 6px;
          padding: 20px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* ── FLOATING PRINT ACTION BAR ── */
        .bmet-print-floating-bar {
          position: fixed;
          bottom: 16px;
          right: 16px;
          z-index: 99;
          display: flex;
          gap: 8px;
        }

        .bmet-btn-print-action {
          background: #0f172a;
          color: #ffffff;
          border: none;
          padding: 9px 16px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.15s;
        }

        .bmet-btn-print-action:hover {
          background: #1e293b;
        }

        /* ── PRINT MEDIA OPTIMIZATION ── */
        @media print {
          .bmet-body {
            background: #ffffff !important;
            padding: 0 !important;
          }

          .bmet-print-floating-bar,
          .bmet-user-bar {
            display: none !important;
          }

          .bmet-main-container {
            max-width: 100% !important;
            gap: 12px !important;
          }

          .bmet-clearance-card,
          .bmet-section-card,
          .bmet-top-header-banner {
            box-shadow: none !important;
            page-break-inside: avoid;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="bmet-main-container">
        <div
          className="bmet-user-bar"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            padding: "6px 12px",
            background: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
            fontSize: 11.5,
            color: "#334155",
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            Signed in as <strong>{user.email}</strong>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: "#1f2937",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              padding: "3px 9px",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            Logout
          </button>
        </div>

        {/* ── TOP HEADER BANNER ── */}
        <div className="bmet-top-header-banner">
          <div className="bmet-header-emblem-left" title="BMET Wheel Emblem">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bmet/imagebmet.png" alt="BMET Emblem" />
          </div>

          <div className="bmet-header-titles-center">
            <div className="bmet-header-title-bn1">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</div>
            <div className="bmet-header-title-bn2">জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো</div>
          </div>

          <div className="bmet-header-emblem-right" title="Government of Bangladesh">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bmet/imagebd.png" alt="Bangladesh Seal" />
          </div>
        </div>

        {!record ? (
          <div className="bmet-clearance-card" style={{ alignItems: "stretch" }}>
            <div className="bmet-card-heading-bn">বহির্গমন ছাড়পত্র যাচাই</div>
            <div className="bmet-card-heading-en">Verify Emigration Clearance</div>
            {error && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  borderRadius: 6,
                  padding: "10px 12px",
                  fontSize: 13,
                  marginBottom: 12,
                  textAlign: "center",
                }}
              >
                {error}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) runSearch({ q: query.trim() });
              }}
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter EC No / Passport / BMET ID"
                required
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#000000",
                  fontSize: 14,
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  background: "#0b7c3e",
                  color: "#ffffff",
                  border: "none",
                  padding: "11px 16px",
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {loading ? "Verifying..." : "Verify Clearance"}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* ── SECTION 1: EMIGRATION CLEARANCE MAIN CARD ── */}
            <div className="bmet-clearance-card">
              <div className="bmet-card-heading-bn">বহির্গমন ছাড়পত্র</div>
              <div className="bmet-card-heading-en">Emigration Clearance</div>

              <div className="bmet-worker-photo-wrap">
                {photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={photoUrl} alt="Worker Photo" />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#64748b",
                      fontSize: 12,
                    }}
                  >
                    No Photo
                  </div>
                )}
              </div>

              <div className="bmet-banner2">
                {hasValue(workerName) && (
                  <div className="bmet-worker-name-text">{workerName}</div>
                )}
                {hasValue(clearanceId) && (
                  <div className="bmet-ec-meta-line">
                    EC No: <strong>{clearanceId}</strong>
                  </div>
                )}
                {hasValue(clearanceDate) && (
                  <div className="bmet-ec-meta-line" style={{ marginTop: 2 }}>
                    EC Date: <strong>{clearanceDate}</strong>
                  </div>
                )}
              </div>

              {mainRows.length > 0 && (
                <div className="bmet-info-table-wrap">
                  <table className="bmet-info-table">
                    <tbody>
                      {mainRows.map(([lbl, val]) => (
                        <tr key={lbl}>
                          <td className="bmet-col-lbl">{lbl}</td>
                          <td className="bmet-col-val">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── SECTION 2: RECRUITING AGENCY ── */}
            <Section
              title="Recruiting Agency"
              rows={[
                ["Name", agencyName],
                ["License No", rlId],
                ["Phone", agencyPhone],
              ]}
            />

            {/* ── SECTION 3: BMET REGISTRATION ── */}
            <Section
              title="BMET Registration"
              rows={[
                ["BMET No", bmetId],
                ["Name", workerName],
                ["Birth Date", birthDate],
                ["Gender", gender],
                ["NID", nidNumber],
              ]}
            />

            {/* ── SECTION 4: PASSPORTS ── */}
            <Section
              title="Passports"
              rows={[
                ["Name", workerName],
                ["Passport No 1", passportNo],
              ]}
            />

            {/* ── SECTION 5: PERMANENT ADDRESS ── */}
            <Section
              title="Permanent Address"
              rows={[
                ["House/Vill/Road", houseRoad],
                ["Post Office", postOffice],
                ["Police Station", policeStation],
                ["Upazila", upazila],
                ["District", district],
                ["Division", division],
              ]}
            />

            {/* ── SECTION 6: EMERGENCY CONTACT ── */}
            <Section
              title="Emergency Contact"
              rows={[
                ["Name", emergencyName],
                ["Relation", emergencyRel],
                ["Mobile", emergencyMob],
                ["Address", emergencyAddr],
              ]}
            />

            {/* ── FLOATING PRINT ACTION BAR ── */}
            <div className="bmet-print-floating-bar">
              <button
                type="button"
                className="bmet-btn-print-action"
                style={{ background: "#475569" }}
                onClick={() => setRecord(null)}
              >
                Search
              </button>
              <button
                type="button"
                className="bmet-btn-print-action"
                onClick={() => window.print()}
                title="Print or save as PDF"
              >
                <span>🖨️</span> <span>Print Clearance</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function BmetVerify({
  categorySlug = "bmet-card",
  initialClearanceId = "",
}: {
  categorySlug?: string;
  initialClearanceId?: string;
}) {
  return (
    <Suspense
      fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}
    >
      <BmetVerifyInner
        categorySlug={categorySlug}
        initialClearanceId={initialClearanceId}
      />
    </Suspense>
  );
}
