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

function KyrgyzstanVerifyInner({
  categorySlug = "kyrgyzstan",
}: {
  categorySlug?: string;
}) {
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
        setErrorMessage(json?.message || "No matching Kyrgyzstan permit record found.");
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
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

  const uniformPermit = record
    ? getExtra(record, "uniformPermitValidity") ||
      (getExtra(record, "uniformPermitStart") && getExtra(record, "uniformPermitEnd")
        ? `${fmtDate(getExtra(record, "uniformPermitStart"))} - ${fmtDate(
            getExtra(record, "uniformPermitEnd")
          )}`
        : "-")
    : "-";

  const visaValidity = record
    ? getExtra(record, "visaValidity") ||
      (getExtra(record, "visaValidityStart") &&
      (getExtra(record, "visaValidityEnd") || record.expireDate)
        ? `${fmtDate(getExtra(record, "visaValidityStart"))} - ${fmtDate(
            getExtra(record, "visaValidityEnd") || record.expireDate || ""
          )}`
        : "-")
    : "-";

  const photoUrl = record ? getImgUrl(record.applicantImage) : "";
  const verifyUrl =
    typeof window !== "undefined" && record
      ? `${window.location.origin}/verify/kyrgyzstan?id=${encodeURIComponent(record._id)}`
      : "";
  const qrUrl = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=${encodeURIComponent(verifyUrl)}`
    : "";

  return (
    <div className="kg-root">
      <style>{`
        .kg-root { font-family: Georgia, "Times New Roman", serif; margin: 0; background: #eceff4; color: #111827; min-height: 100vh; padding: 20px 14px; }
        .kg-search { max-width: 760px; margin: 40px auto; background: #fff; border: 1px solid #d1d5db; padding: 28px; }
        .kg-search h1 { margin: 0 0 10px; font-size: 24px; }
        .kg-search p { line-height: 1.5; color: #475569; margin-bottom: 18px; }
        .kg-form { display: flex; gap: 10px; flex-wrap: wrap; }
        .kg-form input { flex: 1; min-width: 220px; padding: 10px 14px; border: 1px solid #9ca3af; font-size: 15px; font-family: inherit; }
        .kg-form button { border: 0; padding: 10px 22px; font-weight: 700; cursor: pointer; color: #fff; background: #2563eb; }
        .kg-err { max-width: 760px; margin: 14px auto; background: #fee2e2; color: #991b1b; padding: 12px 16px; border: 1px solid #fca5a5; }
        .kg-wrap { max-width: 1020px; margin: 0 auto; overflow-x: auto; }
        .kg-actions { display: flex; gap: 10px; margin-bottom: 12px; justify-content: flex-end; }
        .kg-btn { border: 0; padding: 9px 16px; font-weight: 700; cursor: pointer; color: #fff; background: #2563eb; }
        .kg-page { position: relative; background: #fff; width: 960px; padding: 40px; margin: 0 auto; box-shadow: 0 6px 24px rgba(0,0,0,.08); }
        .kg-head { display: grid; grid-template-columns: 120px 1fr; align-items: center; gap: 14px; }
        .kg-logo { width: 100px; height: 100px; object-fit: contain; }
        .kg-title { text-align: center; }
        .kg-title h1 { font-size: 16px; color: #111827; margin-bottom: 16px; }
        .kg-line { margin: 16px 0 14px; border: 0; border-top: 3px solid #111; }
        .kg-hero { display: grid; grid-template-columns: 155px 1fr; gap: 16px; margin: 28px 0 18px; align-items: center; }
        .kg-photo { width: 150px; height: 185px; object-fit: cover; background: #f1f5f9; }
        .kg-hright { display: grid; justify-items: end; gap: 10px; }
        .kg-ref { font-size: 19px; }
        .kg-qr { width: 120px; height: 120px; }
        .kg-qr img { width: 100%; height: 100%; object-fit: contain; }
        .kg-row { display: grid; grid-template-columns: 440px 1fr; gap: 10px; margin-bottom: 9px; align-items: baseline; font-size: 17px; }
        .kg-val { padding-left: 40px; word-break: break-word; }
        .kg-num { font-family: "Segoe UI", sans-serif; }
        .kg-disc { margin-top: 28px; font-size: 18px; line-height: 1.3; text-align: center; font-weight: 700; }
        .kg-ver { text-align: right; font-size: 12px; color: #9ca3af; margin-top: 6px; }
        @media print { .kg-root { background: #fff; padding: 0; } .kg-actions, .kg-search, .kg-err { display: none !important; } .kg-page { width: 210mm; box-shadow: none; padding: 8mm; } }
      `}</style>

      {!record ? (
        <section className="kg-search">
          <h1>e-gov.com.kg Public Uniform Permit</h1>
          <p>
            Enter the Reference Number or Passport Number to view and print the official
            Kyrgyzstan eVisa / Uniform Permit.
          </p>
          <form className="kg-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Reference Number or Passport Number"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Checking..." : "Verify Permit"}
            </button>
          </form>
          {searched && !loading && errorMessage && <div className="kg-err">{errorMessage}</div>}
        </section>
      ) : (
        <div className="kg-wrap">
          <div className="kg-actions">
            <button
              type="button"
              className="kg-btn"
              style={{ background: "#475569" }}
              onClick={() => {
                setRecord(null);
                setSearched(false);
              }}
            >
              Search Again
            </button>
            <button type="button" className="kg-btn" onClick={() => window.print()}>
              Print / Save PDF
            </button>
          </div>

          <section className="kg-page">
            <div className="kg-head">
              <img className="kg-logo" src="/images/kg/kyg-bg.png" alt="Kyrgyzstan emblem" />
              <div className="kg-title">
                <h1>КЫРГЫЗ РЕСПУБЛИКАСЫНЫН ТЫШКЫ ИШТЕР МИНИСТРЛИГИ</h1>
                <h1>MINISTRY OF FOREIGN AFFAIRS OF THE KYRGYZ REPUBLIC</h1>
                <h1>Бирдиктуу уруксат/Uniform permit</h1>
              </div>
            </div>
            <hr className="kg-line" />
            <div className="kg-hero">
              {photoUrl ? (
                <img className="kg-photo" src={photoUrl} alt="Applicant" />
              ) : (
                <div className="kg-photo" />
              )}
              <div className="kg-hright">
                {hasValue(record.refNumber) && (
                  <div className="kg-ref">
                    Арыздын номери/Reference number:{" "}
                    <span className="kg-num">{record.refNumber}</span>
                  </div>
                )}
                {qrUrl && (
                  <div className="kg-qr">
                    <img src={qrUrl} alt="QR Code" />
                  </div>
                )}
              </div>
            </div>

            {hasValue(record.fullName) && (
              <div className="kg-row">
                <div>Толук аты-жөнү/Full name:</div>
                <div className="kg-val">{record.fullName}</div>
              </div>
            )}
            {hasValue(fmtDate(getExtra(record, "birthday", "dob", "date_of_birth"))) && (
              <div className="kg-row">
                <div>Туулган датасы/Date of birth:</div>
                <div className="kg-val kg-num">
                  {fmtDate(getExtra(record, "birthday", "dob", "date_of_birth"))}
                </div>
              </div>
            )}
            {hasValue(record.nationality) && (
              <div className="kg-row">
                <div>Жарандыгы/Citizenship:</div>
                <div className="kg-val">{record.nationality}</div>
              </div>
            )}
            {hasValue(getExtra(record, "travel_doc_no") || record.passportNumber) && (
              <div className="kg-row">
                <div>
                  Жол жүрүүчү документтин (паспорттун) номери /<br />
                  Number of Travel document (passport):
                </div>
                <div className="kg-val kg-num">
                  {getExtra(record, "travel_doc_no") || record.passportNumber}
                </div>
              </div>
            )}
            {hasValue(getExtra(record, "travel_document")) && (
              <div className="kg-row">
                <div>Жол жүрүүчү документтин түрү/Type of travel document:</div>
                <div className="kg-val">{getExtra(record, "travel_document")}</div>
              </div>
            )}
            {hasValue(fmtDate(getExtra(record, "travel_doc_issue"))) && (
              <div className="kg-row">
                <div>
                  Жол жүрүүчү документтин (паспорттун) берилген датасы/<br />
                  DATE of issue of the travelling document (passport):
                </div>
                <div className="kg-val kg-num">
                  {fmtDate(getExtra(record, "travel_doc_issue"))}
                </div>
              </div>
            )}
            {hasValue(fmtDate(getExtra(record, "travel_doc_expiry"))) && (
              <div className="kg-row">
                <div>
                  Жол жүрүүчү документтин (паспорттун) бүткөн датасы/<br />
                  Date of expiry of the travelling document (passport):
                </div>
                <div className="kg-val kg-num">
                  {fmtDate(getExtra(record, "travel_doc_expiry"))}
                </div>
              </div>
            )}
            {hasValue(uniformPermit) && (
              <div className="kg-row">
                <div>
                  Бирдиктүү документтин мөөнөтү /<br />
                  Validity of uniform permit:
                </div>
                <div className="kg-val kg-num">{uniformPermit}</div>
              </div>
            )}
            {hasValue(record.visaType) && (
              <div className="kg-row">
                <div>Визанын түрү/Type of visa:</div>
                <div className="kg-val">{record.visaType}</div>
              </div>
            )}
            {hasValue(visaValidity) && (
              <div className="kg-row">
                <div>Визанын колдонулуу мөөнөтү/Validity of visa:</div>
                <div className="kg-val kg-num">{visaValidity}</div>
              </div>
            )}
            {hasValue(getExtra(record, "numberOfEntries")) && (
              <div className="kg-row">
                <div>Кирүүлөрдүн саны/Number of entries:</div>
                <div className="kg-val kg-num">{getExtra(record, "numberOfEntries")}</div>
              </div>
            )}
            {hasValue(getExtra(record, "periodOfStayDays")) && (
              <div className="kg-row">
                <div>Жүрүү мөөнөтү/Period of stay(days):</div>
                <div className="kg-val kg-num">{getExtra(record, "periodOfStayDays")}</div>
              </div>
            )}
            {hasValue(getExtra(record, "place_of_issue", "invitationParty")) && (
              <div className="kg-row">
                <div>Чакыруучу тарап/Invitation party:</div>
                <div className="kg-val">{getExtra(record, "place_of_issue", "invitationParty")}</div>
              </div>
            )}
            {hasValue(getExtra(record, "rightToWork")) && (
              <div className="kg-row">
                <div>Иштөөгө уруксут/The right to work:</div>
                <div className="kg-val">{getExtra(record, "rightToWork")}</div>
              </div>
            )}
            {hasValue(fmtDate(record.issueDate || "")) && (
              <div className="kg-row">
                <div className="kg-num">Берилген датасы/Date of issue:</div>
                <div className="kg-val kg-num">{fmtDate(record.issueDate || "")}</div>
              </div>
            )}

            <div className="kg-disc">
              Validity period of a visa is generally longer than period of stay. The validity
              period establishes the first and last dates during which the visa can be used. Period
              of stay indicates the length of time you have permission to remain in Kyrgyzstan
              within the validity period of the visa.
            </div>
            <div className="kg-ver">v3.0</div>
          </section>
        </div>
      )}
    </div>
  );
}

export function KyrgyzstanVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <KyrgyzstanVerifyInner {...props} />
    </Suspense>
  );
}
