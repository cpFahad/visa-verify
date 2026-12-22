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
  issueDate?: string;
  expireDate?: string;
  applicantImage?: { url?: string };
  extraData?: Record<string, unknown>;
}

function pick(rec: VerifyRecord, keys: string[], extraKeys: string[] = []): string {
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

function BmetVerifyInner({ categorySlug = "bmet-card" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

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

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const q = (
      searchParams.get("clearance_id") ||
      searchParams.get("clearance") ||
      searchParams.get("ec_no") ||
      searchParams.get("passport") ||
      searchParams.get("passport_number") ||
      searchParams.get("bmet_id") ||
      searchParams.get("bmet") ||
      searchParams.get("q") ||
      ""
    ).trim();
    if (id || q) {
      setQuery(q);
      runSearch({ id, q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const workerName = record ? pick(record, ["fullName"], ["worker_name"]) : "";
  const clearanceId = record ? pick(record, ["refNumber"], ["clearance_id"]) : "";
  const clearanceDate = record ? pick(record, ["issueDate"], ["clearance_date"]).replace(/[\s-]+/g, "/") : "";
  const birthDate = record ? pick(record, [], ["birth_date"]) : "";
  const bloodGroup = record ? pick(record, [], ["blood_group"]) : "";
  const passportNo = record ? pick(record, ["passportNumber"], ["passport_number"]) : "";
  const passportIssue = record ? pick(record, [], ["passport_issue_date"]) : "";
  const passportExpire = record ? pick(record, ["expireDate"], ["passport_expire_date"]) : "";
  const visaNo = record ? pick(record, [], ["visa_no"]) : "";
  const visaIssue = record ? pick(record, [], ["visa_issue_date"]) : "";
  const visaExpire = record ? pick(record, [], ["visa_expire_date"]) : "";
  const referralNo = record ? pick(record, [], ["referral_no"]) : "";
  const employer = record ? pick(record, [], ["employer"]) : "";
  const country = record ? pick(record, [], ["destination_country"]) : "";
  const agencyName = record ? pick(record, [], ["agency_name"]) : "";
  const rlId = record ? pick(record, [], ["rl_id"]) : "";
  const agencyPhone = record ? pick(record, [], ["agency_phone"]) : "";
  const bmetId = record ? pick(record, ["visaNumber"], ["bmet_id"]) : "";
  const gender = record ? pick(record, [], ["gender"]) : "";
  const nidNumber = record ? pick(record, [], ["nid_number"]) : "";
  const houseRoad = record ? pick(record, [], ["address_house_road"]) : "";
  const postOffice = record ? pick(record, [], ["address_post_office"]) : "";
  const policeStation = record ? pick(record, [], ["address_police_station"]) : "";
  const upazila = record ? pick(record, [], ["address_upazila"]) : "";
  const district = record ? pick(record, [], ["address_district"]) : "";
  const division = record ? pick(record, [], ["address_division"]) : "";
  const emergencyName = record ? (pick(record, [], ["emergency_name"]) || pick(record, [], ["mother_name"])) : "";
  const emergencyRel = record ? pick(record, [], ["emergency_relation"]) : "";
  const emergencyMob = record ? pick(record, [], ["emergency_mobile"]) : "";
  const emergencyAddr = record ? pick(record, [], ["emergency_address"]) : "";
  const photoUrl = record?.applicantImage?.url || "";

  const Section = ({ title, rows }: { title: string; rows: [string, string][] }) => (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      <div className="bmet-sec-head">
        <span className="bmet-sec-title">{title}</span>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="bmet-badge"><img src="/images/bmet/imagebd.png" alt="BD" /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="bmet-badge"><img src="/images/bmet/imagebmet.png" alt="BMET" /></div>
        </div>
      </div>
      <div className="bmet-sec-card">
        <table className="bmet-table"><tbody>
          {rows
            .filter(([, val]) => hasValue(val))
            .map(([lbl, val]) => (
              <tr key={lbl}><td className="bmet-lbl">{lbl}</td><td className="bmet-val">{val}</td></tr>
            ))}
        </tbody></table>
      </div>
    </div>
  );

  return (
    <div className="bmet-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Tiro+Bangla&family=PT+Serif:wght@400;700&display=swap');
        .bmet-root { font-family: 'Inter', -apple-system, sans-serif; background: #fff; color: #111827; min-height: 100vh; display: flex; justify-content: center; }
        .bmet-root * { box-sizing: border-box; }
        .bmet-main { width: 100%; max-width: 440px; display: flex; flex-direction: column; }
        .bmet-top { background: #fff; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.03); }
        .bmet-emblem-l { width: 60px; height: 60px; flex-shrink: 0; }
        .bmet-emblem-r { width: 42px; height: 42px; flex-shrink: 0; }
        .bmet-emblem-l img, .bmet-emblem-r img { width: 100%; height: 100%; object-fit: contain; }
        .bmet-bn1 { font-size: 14.5px; font-weight: 700; color: #0b7c3e; font-family: 'Tiro Bangla', serif; }
        .bmet-bn2 { font-size: 12px; font-weight: 600; color: #a81c3c; font-family: 'Tiro Bangla', serif; margin-top: 2px; }
        .bmet-card { background: #f4f5fa; border-radius: 0 0 6px 6px; padding: 16px 25px 30px; display: flex; flex-direction: column; align-items: center; }
        .bmet-head-bn { font-size: 15px; font-weight: 700; color: #1e293b; font-family: 'Tiro Bangla', serif; text-align: center; }
        .bmet-head-en { font-size: 13.5px; font-weight: 600; color: #1e293b; font-family: 'PT Serif', Georgia, serif; text-align: center; margin: 2px 0 12px; }
        .bmet-photo { width: 118px; height: 118px; border-radius: 100px; overflow: hidden; z-index: 10; background: #e2e8f0; margin-bottom: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
        .bmet-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .bmet-banner2 { background: #fff; padding: 66px 14px 12px; width: 100%; margin-top: -60px; text-align: center; }
        .bmet-worker-name { font-size: 15px; font-weight: 700; color: #0f172a; font-family: 'PT Serif', Georgia, serif; text-transform: uppercase; margin-bottom: 4px; }
        .bmet-meta { font-size: 12px; color: #475569; line-height: 1.35; }
        .bmet-table-wrap { width: 100%; margin-top: 14px; background: #fff; border: 1px solid #e2e8f0; border-radius: 4px; overflow: hidden; }
        .bmet-table { width: 100%; border-collapse: collapse; font-size: 12.5px; background: #fff; }
        .bmet-table tr { border-bottom: 1px solid #edf2f7; }
        .bmet-table tr:last-child { border-bottom: none; }
        .bmet-lbl { width: 44%; padding: 6.5px 12px; color: #475569; border-right: 1px solid #edf2f7; }
        .bmet-val { width: 56%; padding: 6.5px 12px; color: #000; font-weight: 700; word-break: break-word; }
        .bmet-sec-head { display: flex; align-items: center; justify-content: space-between; padding: 10px; background: #fff; }
        .bmet-sec-title { font-size: 14.5px; font-weight: 700; color: #0d8240; }
        .bmet-badge { width: 60px; height: 60px; }
        .bmet-badge img { width: 100%; height: 100%; object-fit: contain; }
        .bmet-sec-card { background: #f4f5fa; border-radius: 0 0 6px 6px; padding: 20px; }
        .bmet-print-bar { position: fixed; bottom: 16px; right: 16px; z-index: 99; display: flex; gap: 8px; }
        .bmet-btn { background: #0f172a; color: #fff; border: none; padding: 9px 16px; border-radius: 999px; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
        @media print { .bmet-print-bar { display: none !important; } }
      `}</style>

      <div className="bmet-main">
        <div className="bmet-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="bmet-emblem-l"><img src="/images/bmet/imagebmet.png" alt="BMET Emblem" /></div>
          <div style={{ textAlign: "center", flex: 1, padding: "0 8px", lineHeight: 1.25 }}>
            <div className="bmet-bn1">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</div>
            <div className="bmet-bn2">জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="bmet-emblem-r"><img src="/images/bmet/imagebd.png" alt="Bangladesh Seal" /></div>
        </div>

        {!record ? (
          <div className="bmet-card" style={{ alignItems: "stretch" }}>
            <div className="bmet-head-bn">বহির্গমন ছাড়পত্র যাচাই</div>
            <div className="bmet-head-en">Verify Emigration Clearance</div>
            {error && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 6, padding: "10px 12px", fontSize: 13, marginBottom: 12, textAlign: "center" }}>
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
                style={{ width: "100%", padding: "11px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", color: "#000", fontSize: 14 }}
              />
              <button type="submit" disabled={loading} style={{ background: "#0b7c3e", color: "#fff", border: "none", padding: "11px 16px", borderRadius: 6, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                {loading ? "Verifying..." : "Verify Clearance"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="bmet-card">
              <div className="bmet-head-bn">বহির্গমন ছাড়পত্র</div>
              <div className="bmet-head-en">Emigration Clearance</div>
              <div className="bmet-photo">
                {photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={photoUrl} alt={workerName} />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontSize: 12 }}>No Photo</div>
                )}
              </div>
              <div className="bmet-banner2">
                <div className="bmet-worker-name">{workerName || "—"}</div>
                <div className="bmet-meta">EC No: <strong>{clearanceId || "—"}</strong></div>
                <div className="bmet-meta" style={{ marginTop: 2 }}>EC Date: <strong>{clearanceDate || "—"}</strong></div>
              </div>
              <div className="bmet-table-wrap">
                <table className="bmet-table"><tbody>
                  {([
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
                  ] as [string, string][])
                    .filter(([, val]) => hasValue(val))
                    .map(([lbl, val]) => (
                      <tr key={lbl}><td className="bmet-lbl">{lbl}</td><td className="bmet-val">{val}</td></tr>
                    ))}
                </tbody></table>
              </div>
            </div>

            <Section title="Recruiting Agency" rows={[["Name", agencyName], ["License No", rlId], ["Phone", agencyPhone]]} />
            <Section title="BMET Registration" rows={[["BMET No", bmetId], ["Name", workerName], ["Birth Date", birthDate], ["Gender", gender], ["NID", nidNumber]]} />
            <Section title="Passports" rows={[["Name", workerName], ["Passport No 1", passportNo]]} />
            <Section title="Permanent Address" rows={[["House/Vill/Road", houseRoad], ["Post Office", postOffice], ["Police Station", policeStation], ["Upazila", upazila], ["District", district], ["Division", division]]} />
            <Section title="Emergency Contact" rows={[["Name", emergencyName], ["Relation", emergencyRel], ["Mobile", emergencyMob], ["Address", emergencyAddr]]} />

            <div className="bmet-print-bar">
              <button type="button" className="bmet-btn" style={{ background: "#475569" }} onClick={() => setRecord(null)}>Search</button>
              <button type="button" className="bmet-btn" onClick={() => window.print()}>🖨️ Print Clearance</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function BmetVerify({ categorySlug = "bmet-card" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <BmetVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
