"use client";

import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { hasValue } from "@/lib/field-utils";
import {
  buildNzQrPayload,
  getNzExtra,
  type NzVerifyRecord,
} from "@/lib/newzealand/format";

interface Props {
  record: NzVerifyRecord;
  onBack: () => void;
}

export function NewZealandDocuments({ record, onBack }: Props) {
  const barcodeRef = useRef<SVGSVGElement | null>(null);

  const visaNumber = record.visaNumber || getNzExtra(record, "visaNumber");
  const fullName = record.fullName || getNzExtra(record, "fullName", "name");
  const dob = getNzExtra(record, "dateOfBirth", "dob", "birthday");
  const gender = getNzExtra(record, "gender", "sex");
  const nationality =
    record.nationality || getNzExtra(record, "nationality");
  const passportNationality =
    getNzExtra(record, "passportNationality") || nationality;
  const passportNumber =
    record.passportNumber ||
    getNzExtra(record, "passportNumber", "passportNo");
  const clientNumber = getNzExtra(record, "clientNumber");
  const nzetaRef =
    getNzExtra(record, "nzetaReferenceNumber") || visaNumber || record.refNumber || "";
  const nzetaExpiry =
    getNzExtra(record, "nzetaExpiryDate") || record.expireDate || "";
  const status = getNzExtra(record, "nzetaStatus", "visaStatus") || record.status || "Issued";
  const issueDate = getNzExtra(record, "visaStartDate", "nzetaIssueDate") || record.issueDate || "";
  const expireDate = getNzExtra(record, "visaExpiryDate", "lastArrivalDate") || record.expireDate || "";
  const entryType = getNzExtra(record, "visaEntryMultiplicity", "entryType", "entries");
  const visaType = record.visaType || getNzExtra(record, "visaType");
  const employerName = getNzExtra(record, "employerName");
  const jobTitle = getNzExtra(record, "jobTitle");
  const monthlyWage = getNzExtra(record, "monthlyWage");
  const minHourlyWage = getNzExtra(record, "minimumHourlyWage");
  const skillLevel = getNzExtra(record, "skillLevel");
  const conditions = getNzExtra(record, "employmentConditions");
  const issuingAuthority = getNzExtra(record, "visaIssuingAuthority", "placeOfIssue");
  const processingFee = getNzExtra(record, "visaProcessingFee");
  const verifyWebsite = getNzExtra(record, "verificationWebsite") || "https://immigration.govt.nz";

  const qrPayload = buildNzQrPayload(record);
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=0&data=${encodeURIComponent(qrPayload)}`;

  useEffect(() => {
    if (!barcodeRef.current || !visaNumber) return;
    try {
      JsBarcode(barcodeRef.current, visaNumber, {
        format: "CODE128",
        displayValue: true,
        height: 54,
        width: 1.7,
        fontSize: 13,
        margin: 0,
      });
    } catch {
      // ignore invalid barcode chars
    }
  }, [visaNumber]);

  const workRows: [string, string][] = [
    ["Applicant", fullName],
    ["Date of Birth", dob],
    ["Gender", gender],
    ["Nationality", nationality],
    ["Passport No", passportNumber],
    ["Client Number", clientNumber],
  ].filter(([, v]) => hasValue(v)) as [string, string][];

  const evisaRows: [string, string][] = [
    ["e-Visa Number:", visaNumber],
    ["Name:", fullName],
    ["Date of birth:", dob],
    ["Sex:", gender],
    ["Nationality:", nationality],
    ["Travel documents number:", passportNumber],
    ["Visa issue date:", issueDate],
    ["Visa valid till:", expireDate],
    ["Type of visa:", visaType],
    ["Employer:", employerName],
    ["Designation:", jobTitle],
    ["Wages:", monthlyWage],
    ["Visa issuing authority:", issuingAuthority],
    ["Visa processing fee:", processingFee],
  ].filter(([, v]) => hasValue(v)) as [string, string][];

  const todayStr = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="nzd-root">
      <style>{`
        .nzd-root * { box-sizing: border-box; }
        .nzd-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background: #f4f7fa; color: #2b2b2b; min-height: 100vh; padding: 16px 12px 40px; }
        .nzd-actions { max-width: 794px; margin: 0 auto 14px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: space-between; }
        .nzd-btn { display: inline-flex; align-items: center; border: none; border-radius: 6px; padding: 9px 16px; font-weight: 700; cursor: pointer; font-size: 13px; color: #fff; }
        .nzd-back { background: #334155; }
        .nzd-print { background: #2563eb; }
        .nzd-scroll { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .nzd-page { width: 794px; min-width: 794px; background: #fff; margin: 0 auto 16px; padding: 28px 44px 32px; box-shadow: 0 2px 12px rgba(0,0,0,.08); position: relative; }
        .nzd-page p { margin: 0 0 8px; line-height: 1.48; }
        .nzd-page-3-inner { background-image: url('/images/zn/nz-watermark.png'); background-repeat: repeat; background-size: 50% auto; padding: 4px; }
        .nzd-card { border: 2px solid #003166; margin-bottom: 12px; padding: 12px 14px; }
        @page { size: A4 portrait; margin: 0; }
        @media print {
          .nzd-root { background: #fff !important; padding: 0 !important; }
          .nzd-actions { display: none !important; }
          .nzd-scroll { overflow: visible !important; }
          .nzd-page { width: 210mm !important; min-width: 0 !important; min-height: 297mm; margin: 0 auto !important; padding: 12mm 16mm !important; box-shadow: none !important; page-break-after: always; break-after: page; }
          .nzd-page:last-of-type { page-break-after: auto; break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="nzd-actions">
        <button type="button" className="nzd-btn nzd-back" onClick={onBack}>
          &larr; Back to Verification
        </button>
        <button type="button" className="nzd-btn nzd-print" onClick={() => window.print()}>
          Print / Save All 4 Pages (PDF)
        </button>
      </div>

      <div className="nzd-scroll">
        {/* PAGE 1: NZeTA LETTER */}
        <section className="nzd-page">
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            NZeTA (New Zealand Electronic Travel Authority){" "}
            {hasValue(visaNumber) && <strong>{visaNumber}</strong>} has been issued
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/zn/nz-header.png"
            alt="New Zealand Immigration and NZeTA"
            style={{ display: "block", width: "100%", height: "auto", margin: "12px 0" }}
          />
          <div style={{ fontSize: 13, marginBottom: 18, lineHeight: 1.6 }}>
            {hasValue(status) && <div>Status: {status}</div>}
            {hasValue(fullName) && <div>Name: {fullName}</div>}
            {hasValue(passportNumber) && <div>Passport Number: {passportNumber}</div>}
            {hasValue(passportNationality) && <div>Passport Nationality: {passportNationality}</div>}
            {hasValue(nzetaRef) && <div>NZeTA Reference Number: {nzetaRef}</div>}
            {hasValue(nzetaExpiry) && <div>NZeTA expiry date: {nzetaExpiry}</div>}
          </div>
          <p>Your NZeTA (New Zealand Electronic Travel Authority) has been <strong>issued</strong>.</p>
          <p>Your NZeTA lets you <strong>travel to or transit</strong> New Zealand.</p>
          <p>When you travel to New Zealand, you must have a valid visa or travel authority. This will be checked when you board your plane or cruise.</p>
          <p style={{ marginBottom: 34 }}>You must also check in with the passport listed in this notification.</p>
          <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 18 }}>Now your NZeTA has been issued, what next?</p>
          <ul style={{ marginLeft: 32, fontSize: 13, lineHeight: 1.65 }}>
            <li style={{ marginBottom: 14 }}>
              Check that the details in this notification (including your given, middle and family names) exactly match your passport details. If they do not match, or your details change, you will not be allowed to travel to New Zealand using this NZeTA.
            </li>
            <li>
              Your NZeTA is not a visa and does not guarantee entry into New Zealand. If you are flying to New Zealand and intend to enter, you must apply for entry permission by completing an arrival card and presenting it to an immigration officer when you arrive in New Zealand.
            </li>
          </ul>
          <div style={{ marginTop: 40, fontSize: 12, lineHeight: 1.6 }}>
            <p>For information on what to see and do in New Zealand, visit <span style={{ color: "#2563eb" }}>www.newzealand.com</span>.</p>
            <p>See you in New Zealand</p>
            <p>This message and any files transmitted with it are confidential and solely for the use of the intended recipient.</p>
          </div>
        </section>

        {/* PAGE 2: WORK VISA APPROVAL */}
        <section className="nzd-page">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <p>Date : {todayStr}</p>
              <p style={{ fontWeight: 700 }}>New Zealand Work Visa Approval</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/zn/nz-logo.jpg" alt="New Zealand Immigration" style={{ width: 150, height: "auto" }} />
          </div>

          <p style={{ fontSize: 13, marginBottom: 14 }}>
            Application Reference Number{" "}
            {hasValue(visaNumber) && <strong>{visaNumber}</strong>} — a New Zealand Work Visa has been approved.
            If this application has been made through an immigration adviser, lawyer or other representative, this entire document must be provided to the applicant.
          </p>

          <div className="nzd-card">
            <p style={{ textAlign: "center", fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Work Visa Details</p>
            <table style={{ width: "100%", fontSize: 13, marginBottom: 14, borderCollapse: "collapse" }}>
              <tbody>
                {workRows.map(([lbl, val]) => (
                  <tr key={lbl}>
                    <td style={{ fontWeight: 700, width: 140, padding: "2px 0" }}>{lbl}</td>
                    <td style={{ padding: "2px 0" }}>: {val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ fontSize: 13, lineHeight: 1.55 }}>
              {hasValue(issueDate) && (
                <div>The Start Date of your Visa is: <strong>{issueDate}</strong></div>
              )}
              {hasValue(expireDate) && (
                <div>You must arrive in New Zealand before: <strong>{expireDate}</strong></div>
              )}
              {hasValue(entryType) && (
                <div>The number of times you may enter New Zealand using this visa is: <strong>{entryType}</strong></div>
              )}
              {hasValue(expireDate) && (
                <div>Your Visa expires and you must leave New Zealand on or before: <strong>{expireDate}</strong></div>
              )}
              {hasValue(skillLevel) && (
                <div style={{ marginTop: 8 }}>Your Employment has been assessed as {skillLevel}.</div>
              )}
              {hasValue(conditions) && (
                <div style={{ marginTop: 8 }}>The Conditions of your visa: {conditions}</div>
              )}
              {hasValue(minHourlyWage) && (
                <div style={{ marginTop: 8 }}>You must be paid at least {minHourlyWage}.</div>
              )}
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <div style={{ fontWeight: 700, textAlign: "center", fontSize: 16, marginBottom: 14 }}>
              PRINT THIS DOCUMENT AND CARRY IT WITH YOUR PASSPORT AT ALL TIMES
            </div>
            <p style={{ fontSize: 13 }}>
              The details above reflect the electronic record of your visa held by Immigration New Zealand (INZ). Do not attempt to alter this letter. It is an offence under the Immigration Act 2009 to use a document that you know has been altered.
            </p>
            <p style={{ fontSize: 13 }}>
              Please check that the above visa details match your passport before you travel and contact INZ immediately if there are any errors.
            </p>
            <p style={{ fontSize: 13 }}>
              Verification service &gt;&gt;{" "}
              <span style={{ color: "#2563eb", textDecoration: "underline" }}>{verifyWebsite}</span>
            </p>
            <div style={{ marginTop: 26 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/zn/nz-ministry-logo.jpg"
                alt="Ministry of Business, Innovation & Employment"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
          </div>
        </section>

        {/* PAGE 3: e-Visa for New Zealand */}
        <section className="nzd-page">
          <div className="nzd-page-3-inner">
            <div style={{ textAlign: "center", fontSize: 28, fontWeight: 700, marginTop: 12, marginBottom: 8, letterSpacing: 1 }}>
              e-Visa for New Zealand
            </div>
            <hr style={{ border: "1.5px solid #111", marginBottom: 24 }} />
            <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>
              You are required to bring this paper e-Visa with you as the airline requires you to produce it for verification when you check-in.
            </div>
            <table style={{ width: "100%", fontSize: 14, marginBottom: 16, borderCollapse: "collapse" }}>
              <tbody>
                {evisaRows.map(([lbl, val]) => (
                  <tr key={lbl}>
                    <td style={{ width: 210, fontWeight: 700, padding: "3px 0" }}>{lbl}</td>
                    <td style={{ fontWeight: 700, padding: "3px 0" }}>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasValue(visaNumber) && (
              <div style={{ margin: "24px 0 18px 8px" }}>
                <svg ref={barcodeRef} />
              </div>
            )}

            <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 18 }}>
              You are required to bring this paper e-Visa with you as the airline requires you to produce it for verification when you check in.
            </p>
            <p style={{ fontSize: 14, marginBottom: 18 }}>
              You may wish to visit our website at{" "}
              <span style={{ color: "#2563eb", textDecoration: "underline" }}>https://immigration.govt.nz</span>{" "}
              to verify the information contained in this e-Visa.
            </p>
            <p style={{ fontSize: 14, marginBottom: 14 }}>
              <strong style={{ textDecoration: "underline" }}>Important Note:</strong> A New Zealand visa is not an immigration pass. It is a pre-entry permission for you to travel to, and seek entry into New Zealand. Possession of a valid visa alone does not guarantee entry into New Zealand. You must also meet the following entry requirements:
            </p>
            <ol style={{ marginLeft: 30, fontSize: 14, listStyleType: "lower-roman", lineHeight: 1.7, marginBottom: 16 }}>
              <li>Hold a passport with at least 6 months validity.</li>
              <li>Have sufficient support for the period of stay in New Zealand.</li>
              <li>Have confirmed onward/return air ticket(s).</li>
            </ol>
            <p style={{ fontSize: 14 }}>
              The grant of an immigration pass will be determined by immigration officers at the point of entry. Please check your passport for the arrival endorsement and take note of the period of stay granted before leaving the checkpoint.
            </p>
          </div>
        </section>

        {/* PAGE 4: VISA GRANT LETTER */}
        <section className="nzd-page" style={{ minHeight: 1080, fontFamily: "Arial, Helvetica, sans-serif" }}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/zn/nz-fidn-logo.jpg"
              alt="New Zealand FIDN"
              style={{ width: "105%", marginLeft: "-2.5%", height: "auto" }}
            />
          </div>
          <div style={{ position: "relative", marginTop: 8 }}>
            <div style={{ textAlign: "center", fontSize: 18, fontWeight: 700, textDecoration: "underline", marginBottom: 24 }}>
              VISA GRANT LETTER
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrImageUrl}
              alt="QR Code"
              style={{ position: "absolute", right: 0, top: 20, width: 175, height: 175, background: "#fff" }}
            />
          </div>

          <div style={{ fontSize: 16, marginBottom: 28, marginTop: 10 }}>
            Dear Mr/Ms, <span>{fullName}</span>
          </div>
          <div style={{ fontSize: 16, marginBottom: 10 }}>Grant Letter of Electronic Travel Authorization for New Zealand</div>
          {hasValue(status) && <div style={{ fontSize: 16, marginBottom: 8 }}>Status: <span>{status}</span></div>}
          {hasValue(fullName) && <div style={{ fontSize: 16, marginBottom: 8 }}>Name: <span style={{ textTransform: "uppercase" }}>{fullName}</span></div>}
          {hasValue(passportNumber) && <div style={{ fontSize: 16, marginBottom: 8 }}>Passport Number: <span>{passportNumber}</span></div>}
          {hasValue(visaNumber) && <div style={{ fontSize: 16, marginBottom: 8 }}>Visa Number: <span>{visaNumber}</span></div>}
          {hasValue(issueDate) && <div style={{ fontSize: 16, marginBottom: 8 }}>Visa issue Date: <span>{issueDate}</span></div>}
          {hasValue(expireDate) && <div style={{ fontSize: 16, marginBottom: 18 }}>Visa Valid Till: <span>{expireDate}</span></div>}

          <p style={{ fontSize: 16, marginBottom: 18 }}>
            You are now authorised to pass through all international airports in New Zealand as a listed international passenger. When you travel to New Zealand, you will need to bring the passport you used to apply for the visa, as the visa is electronically linked to it.
          </p>
          <p style={{ fontSize: 16, marginBottom: 18 }}>
            New Zealand border services agency and airline check-in staff will have electronic access to check your visa online status. You can check your online status at {verifyWebsite}.
          </p>
          <p style={{ fontSize: 16, marginBottom: 18 }}>
            Any opinions expressed in the message are not necessarily those of the Ministry of Business, Innovation and Employment. This message and any transmitted file with it are confidential and solely for the use of the intended recipient.
          </p>
          <div style={{ fontSize: 16, marginBottom: 30 }}>
            <p style={{ marginBottom: 24 }}>Thank you</p>
            Immigration New Zealand
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, textDecoration: "underline" }}>
            *Note: this paper is authorized by Immigration New Zealand and valid till the end of visa expiry date.
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/zn/nz-immigration-logo.jpg" alt="Immigration New Zealand" style={{ width: 100, height: "auto" }} />
          </div>
        </section>
      </div>
    </div>
  );
}
