"use client";

import { hasValue } from "@/lib/field-utils";
import {
  formatKgDate,
  getKgExtra,
  getKgPhotoUrl,
  resolveUniformPermit,
  resolveVisaValidity,
  type KgPublicRecord,
} from "@/lib/kyrgyzstan/format";

interface Props {
  record: KgPublicRecord;
  qrTargetUrl?: string;
  onBack?: () => void;
}

export function KyrgyzstanPermitPdf({
  record,
  qrTargetUrl,
  onBack,
}: Props) {
  const photoUrl = getKgPhotoUrl(record.applicantImage);
  const resolvedQrTarget =
    qrTargetUrl ||
    (typeof window !== "undefined" ? window.location.href : "");
  const qrUrl = resolvedQrTarget
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=${encodeURIComponent(
        resolvedQrTarget
      )}`
    : "";

  const uniformPermit = resolveUniformPermit(record);
  const visaValidity = resolveVisaValidity(record);

  const rows: Array<{ label: string; value: string; isNum?: boolean }> = [
    {
      label: "Толук аты-жөнү/Full name:",
      value: record.fullName || "",
    },
    {
      label: "Туулган датасы/Date of birth:",
      value: formatKgDate(
        record.birthday || getKgExtra(record, "birthday", "dob", "date_of_birth")
      ),
      isNum: true,
    },
    {
      label: "Жарандыгы/Citizenship:",
      value: record.nationality || "",
    },
    {
      label:
        "Жол жүрүүчү документтин (паспорттун) номери / Number of Travel document (passport):",
      value:
        getKgExtra(record, "travel_doc_no", "travelDocNo") ||
        record.passportNumber ||
        "",
      isNum: true,
    },
    {
      label: "Жол жүрүүчү документтин түрү/Type of travel document:",
      value: getKgExtra(record, "travel_document", "travelDocument"),
    },
    {
      label:
        "Жол жүрүүчү документтин (паспорттун) берилген датасы/ DATE of issue of the travelling document (passport):",
      value: formatKgDate(
        getKgExtra(record, "travel_doc_issue", "travelDocIssue")
      ),
      isNum: true,
    },
    {
      label:
        "Жол жүрүүчү документтин (паспорттун) бүткөн датасы/ Date of expiry of the travelling document (passport):",
      value: formatKgDate(
        getKgExtra(record, "travel_doc_expiry", "travelDocExpiry")
      ),
      isNum: true,
    },
    {
      label: "Бирдиктүү документтин мөөнөтү / Validity of uniform permit:",
      value: uniformPermit,
      isNum: true,
    },
    {
      label: "Визанын түрү/Type of visa:",
      value: record.visaType || "",
    },
    {
      label: "Визанын колдонулуу мөөнөтү/Validity of visa:",
      value: visaValidity,
      isNum: true,
    },
    {
      label: "Кирүүлөрдүн саны/Number of entries:",
      value: getKgExtra(record, "numberOfEntries", "entries"),
      isNum: true,
    },
    {
      label: "Жүрүү мөөнөтү/Period of stay(days):",
      value: getKgExtra(record, "periodOfStayDays", "visa_fee"),
      isNum: true,
    },
    {
      label: "Чакыруучу тарап/Invitation party:",
      value: getKgExtra(record, "place_of_issue", "invitationParty"),
    },
    {
      label: "Иштөөгө уруксут/The right to work:",
      value: getKgExtra(record, "rightToWork"),
    },
    {
      label: "Берилген датасы/Date of issue:",
      value: formatKgDate(record.issueDate || ""),
      isNum: true,
    },
  ].filter((row) => hasValue(row.value));

  return (
    <div className="kgpdf-root">
      <style>{`
        .kgpdf-root * { box-sizing: border-box; }
        .kgpdf-root { font-family: Georgia, "Times New Roman", serif; margin: 0; background: #eceff4; color: #111827; min-height: 100vh; padding: 20px 12px; }
        .kgpdf-wrap { max-width: 1080px; margin: 0 auto; overflow-x: auto; }
        .kgpdf-actions { display: flex; gap: 10px; margin: 0 auto 12px; max-width: 960px; flex-wrap: wrap; justify-content: flex-end; }
        .kgpdf-btn { border: 0; padding: 9px 14px; font-weight: 700; cursor: pointer; color: #fff; background: #2563eb; border-radius: 6px; font-size: 14px; }
        .kgpdf-btn-dark { background: #334155; }
        .kgpdf-page { position: relative; background: #fff; width: 960px; padding: 40px; margin: 0 auto; box-shadow: 0 6px 24px rgba(0,0,0,.08); }
        .kgpdf-head { display: grid; grid-template-columns: 130px 1fr; align-items: center; gap: 14px; }
        .kgpdf-logo { width: 100px; height: 100px; object-fit: contain; }
        .kgpdf-title { text-align: center; }
        .kgpdf-title h1 { font-size: 16px; margin: 0 0 14px; color: #111827; font-weight: 700; }
        .kgpdf-line { margin: 16px 0 14px; border: 0; border-top: 3px solid #111; }
        .kgpdf-hero { display: grid; grid-template-columns: 155px 1fr; gap: 16px; margin: 26px 0 18px; align-items: center; }
        .kgpdf-photo { width: 150px; height: auto; object-fit: cover; background: #f1f5f9; }
        .kgpdf-hright { display: grid; justify-items: end; gap: 10px; }
        .kgpdf-ref { font-size: 20px; }
        .kgpdf-qr { width: 120px; height: 120px; background: #fff; display: flex; align-items: center; justify-content: center; }
        .kgpdf-qr img { width: 100%; height: 100%; object-fit: contain; display: block; }
        .kgpdf-row { display: grid; grid-template-columns: 440px 1fr; gap: 10px; margin-bottom: 10px; align-items: baseline; font-size: 18px; }
        .kgpdf-val { padding-left: 48px; font-weight: 500; text-transform: capitalize; word-break: break-word; }
        .kgpdf-num { font-family: "Segoe UI", Arial, sans-serif; }
        .kgpdf-disc { margin-top: 30px; font-size: 19px; line-height: 1.28; text-align: center; font-weight: 700; }
        .kgpdf-ver { text-align: right; font-size: 12px; color: #9ca3af; margin-top: 6px; padding-right: 4px; }
        @page { size: A4 portrait; margin: 4mm; }
        @media print {
          .kgpdf-root { background: #fff !important; padding: 0 !important; }
          .kgpdf-actions { display: none !important; }
          .kgpdf-wrap { overflow: visible !important; max-width: none !important; }
          .kgpdf-page { width: 8.27in !important; box-shadow: none !important; padding: 5mm 6mm 4mm !important; }
          .kgpdf-row { grid-template-columns: 400px 1fr; font-size: 16px; }
        }
      `}</style>

      <div className="kgpdf-actions">
        {onBack && (
          <button
            type="button"
            className="kgpdf-btn kgpdf-btn-dark"
            onClick={onBack}
          >
            &larr; Back to Search
          </button>
        )}
        <button
          type="button"
          className="kgpdf-btn"
          onClick={() => window.print()}
        >
          Print / Save PDF
        </button>
      </div>

      <div className="kgpdf-wrap">
        <section className="kgpdf-page">
          <div className="kgpdf-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="kgpdf-logo"
              src="/images/kg/kyg-bg.png"
              alt="Kyrgyzstan logo"
            />
            <div className="kgpdf-title">
              <h1>КЫРГЫЗ РЕСПУБЛИКАСЫНЫН ТЫШКЫ ИШТЕР МИНИСТРЛИГИ</h1>
              <h1>MINISTRY OF FOREIGN AFFAIRS OF THE KYRGYZ REPUBLIC</h1>
              <h1>Бирдиктуу уруксат/Uniform permit</h1>
            </div>
          </div>

          <hr className="kgpdf-line" />

          <div className="kgpdf-hero">
            {photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img className="kgpdf-photo" src={photoUrl} alt="Applicant" />
            ) : (
              <div className="kgpdf-photo" />
            )}

            <div className="kgpdf-hright">
              {hasValue(record.refNumber) && (
                <div className="kgpdf-ref">
                  Арыздын номери/Reference number:{" "}
                  <span className="kgpdf-num">{record.refNumber}</span>
                </div>
              )}
              {qrUrl && (
                <div className="kgpdf-qr">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl} alt="QR Code" />
                </div>
              )}
            </div>
          </div>

          <div>
            {rows.map((r) => (
              <div className="kgpdf-row" key={r.label}>
                <div className={r.label.includes("Date of issue:") ? "kgpdf-num" : ""}>
                  {r.label}
                </div>
                <div className={`kgpdf-val ${r.isNum ? "kgpdf-num" : ""}`}>
                  {r.value}
                </div>
              </div>
            ))}
          </div>

          <h2 className="kgpdf-disc">
            Validity period of a visa is generally longer than period of stay.
            The validity period establishes the first and last dates during
            which the visa can be used. Period of stay indicates the length of
            time you have permission to remain in Kyrgyzstan within the validity
            period of the visa.
          </h2>
          <div className="kgpdf-ver">v3.0</div>
        </section>
      </div>
    </div>
  );
}
