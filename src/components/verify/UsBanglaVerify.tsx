"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { hasValue } from "@/lib/field-utils";
import type { UbSessionUser } from "@/lib/us-bangla/auth";
import { UsBanglaHeader } from "@/components/us-bangla/UsBanglaHeader";
import { UsBanglaFooter } from "@/components/us-bangla/UsBanglaFooter";
import { UsBanglaLanding } from "@/components/us-bangla/UsBanglaLanding";
import { UsBanglaLogin } from "@/components/us-bangla/UsBanglaLogin";
import { UsBanglaRegister } from "@/components/us-bangla/UsBanglaRegister";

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

type ViewMode = "landing" | "login" | "register" | "verify";

function str(val: unknown): string {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" && Number.isFinite(val)) return String(val);
  return "";
}

function money(val: unknown): string {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function fmtDate(val?: string): string {
  const s = (val || "").trim();
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function UsBanglaVerifyInner({ categorySlug = "us-bangla" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [user, setUser] = useState<UbSessionUser | null>(null);
  const [mode, setMode] = useState<ViewMode>("landing");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
    setMode("verify");
    setLoading(true);
    setSearched(true);
    setRecord(null);
    setErrorMsg("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record as VerifyRecord);
      } else {
        setErrorMsg("No US-Bangla Airlines ticket found for this reference.");
      }
    } catch {
      setErrorMsg("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/ub/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { user?: UbSessionUser | null }) => setUser(j?.user || null))
      .catch(() => setUser(null));

    const id = (searchParams.get("id") || "").trim();
    const q = (
      searchParams.get("q") ||
      searchParams.get("pnr") ||
      searchParams.get("passport") ||
      ""
    ).trim();
    const pathLower =
      typeof window !== "undefined" ? window.location.pathname.toLowerCase() : "";

    if (id) {
      void runSearch({ id });
      return;
    }
    if (q) {
      setKeyword(q);
      void runSearch({ q });
      return;
    }
    if (pathLower.endsWith("login.php")) setMode("login");
    else if (pathLower.endsWith("register.php")) setMode("register");
    else if (pathLower.endsWith("verified-ticket.php") || pathLower.endsWith("check-status.php")) {
      setMode("verify");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function handleLogout() {
    await fetch("/api/ub/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setRecord(null);
    setSearched(false);
    setErrorMsg("");
    setMode("landing");
  }

  if (mode === "login") {
    return (
      <UsBanglaLogin
        onHome={() => setMode("landing")}
        onOpenRegister={() => setMode("register")}
        onVerify={() => setMode("verify")}
        onLoginSuccess={(u) => {
          setUser(u);
          setMode("verify");
        }}
      />
    );
  }

  if (mode === "register") {
    return (
      <UsBanglaRegister
        onHome={() => setMode("landing")}
        onOpenLogin={() => setMode("login")}
        onVerify={() => setMode("verify")}
      />
    );
  }

  if (mode === "landing") {
    return (
      <UsBanglaLanding
        user={user}
        onLogin={() => setMode(user ? "verify" : "login")}
        onVerify={() => setMode("verify")}
        onLogout={() => void handleLogout()}
      />
    );
  }

  const ex = record?.extraData || {};
  const bookingRef = record
    ? record.visaNumber || str(ex.bookingRef) || str(ex.pnr)
    : "";
  const issueDate = record ? fmtDate(record.issueDate) : "";
  const placeOfIssue = str(ex.place_of_issue) || str(ex.placeOfIssue);
  const payment = (ex.payment && typeof ex.payment === "object"
    ? (ex.payment as Record<string, unknown>)
    : {}) as Record<string, unknown>;
  const issuedBy = str(payment.issuedBy) || str(ex.issuedBy);
  const passengers = Array.isArray(ex.passengers)
    ? (ex.passengers as Record<string, unknown>[])
    : [];
  const flights = Array.isArray(ex.flights)
    ? (ex.flights as Record<string, unknown>[])
    : [];
  const fareRules = Array.isArray(ex.fareRules)
    ? (ex.fareRules as Record<string, unknown>[])
    : [];

  let totalBase = 0;
  let totalTax = 0;
  let totalAll = 0;
  for (const p of passengers) {
    totalBase += Number(p.baseFare || 0);
    totalTax += Number(p.tax || 0);
    totalAll += Number(p.totalFare || p.ticketFare || 0);
  }

  const tripSeg = flights
    .map((f) => `${str(f.fromCode || f.from)} → ${str(f.toCode || f.to)}`)
    .filter((s) => s !== " → ")
    .join(" / ");

  const taxParts: string[] = [];
  if (payment.taxBreakdown && typeof payment.taxBreakdown === "object") {
    for (const [code, amt] of Object.entries(
      payment.taxBreakdown as Record<string, unknown>
    )) {
      if (hasValue(str(amt))) taxParts.push(`${code} : ${money(amt)}`);
    }
  } else {
    for (const [code, key] of [
      ["YQ", "taxYQ"],
      ["OT", "taxOT"],
      ["UT", "taxUT"],
      ["E5", "taxE5"],
    ] as const) {
      if (hasValue(str(payment[key]))) taxParts.push(`${code} : ${money(payment[key])}`);
    }
  }
  const taxBreakdownStr =
    str(payment.taxBreakdownStr) || (taxParts.length ? `${taxParts.join("; ")};` : "");

  return (
    <div className="ubv-root">
      <style>{`
        .ubv-root * { box-sizing: border-box; }
        .ubv-root { font-family: Arial, Helvetica, sans-serif; background: #d5d5d5; color: #222; min-height: 100vh; display: flex; flex-direction: column; }

        .ubv-search-screen { flex: 1; display: flex; align-items: center; justify-content: center; padding: 48px 16px; background: #d5d5d5; }
        .ubv-search-inner { width: 100%; max-width: 520px; background: #fff; border-radius: 14px; box-shadow: 0 8px 32px rgba(0,0,0,.15); padding: 38px 36px 32px; text-align: center; }
        .ubv-search-logo { display: block; height: 60px; margin: 0 auto 18px; }
        .ubv-search-title { font-size: 20px; font-weight: 800; color: #0073BB; margin: 0 0 6px; }
        .ubv-search-note { font-size: 13px; color: #555; margin: 0 0 18px; }
        .ubv-search-form { display: flex; gap: 8px; flex-wrap: wrap; }
        .ubv-search-form input { flex: 1; min-width: 200px; padding: 12px 14px; border: 2px solid #c8ccd4; border-radius: 8px; font-size: 14px; outline: none; }
        .ubv-search-form input:focus { border-color: #0073BB; }
        .ubv-search-form button { padding: 12px 22px; background: #0073BB; color: #fff; border: none; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; }
        .ubv-err { background: #fff0f0; border: 1px solid #f5b7b7; color: #8f0b22; border-radius: 8px; padding: 11px 14px; font-weight: 700; font-size: 13px; margin-bottom: 12px; }

        .ubv-actions { display: flex; gap: 10px; justify-content: center; padding: 12px; background: #fff; border-bottom: 1px solid #ccc; position: sticky; top: 0; z-index: 40; flex-wrap: wrap; }
        .ubv-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 5px; font-weight: 700; font-size: 13px; cursor: pointer; border: none; color: #fff; }
        .ubv-scroll { overflow-x: auto; padding: 14px 10px 30px; -webkit-overflow-scrolling: touch; }

        .ubv-page { width: 210mm; min-width: 210mm; min-height: 297mm; margin: 0 auto 16px; background: #fff; box-shadow: 0 1px 12px rgba(0,0,0,.18); position: relative; font-size: 10px; line-height: 1.35; display: flex; flex-direction: column; }
        .ubv-topbar { height: 6px; background: #0073BB; }
        .ubv-page-aria { margin: 0 15mm; }
        .ubv-hdr { display: flex; justify-content: space-between; align-items: flex-start; border: 1px solid #aaa; padding: 10px 5mm 8px; }
        .ubv-hdr-logo img { height: 60px; display: block; }
        .ubv-hdr-eticket { font-size: 32px; font-weight: 700; color: #0073BB; line-height: 1; text-align: right; }
        .ubv-bref-wrap { display: flex; align-items: baseline; justify-content: flex-end; gap: 6px; margin-top: 2px; }
        .ubv-bref-lbl { font-size: 9px; color: #555; }
        .ubv-bref-val { font-size: 26px; font-weight: 700; line-height: 1; }
        .ubv-pin { padding: 0 15mm 10mm; flex: 1; }

        .ubv-sec-title { font-size: 16px; font-weight: 700; color: rgb(4 35 90); margin: 10px 0 4px; border-bottom: 2px solid #999; display: inline-block; }
        .ubv-tb { width: 100%; border-collapse: collapse; border: 1px solid #999; }
        .ubv-tb th, .ubv-tb td { padding: 3px 5px; font-size: 9px; vertical-align: middle; text-align: center; }
        .ubv-tb th { border-bottom: 1px solid #999; font-weight: 700; font-size: 8px; white-space: nowrap; }
        .ubv-teams th, .ubv-teams td { border: 1px solid #999; }
        .ubv-left { text-align: left !important; }
        .ubv-rgt { text-align: right !important; }
        .ubv-bld { font-weight: 700; }
        .ubv-mono { font-family: 'Courier New', monospace; font-size: 9px; }

        .ubv-tnote { font-size: 9.5px; line-height: 1.42; padding: 5px 6px; color: #333; border: 1px solid #999; border-top: 0; }
        .ubv-tnote p { margin: 0 0 1.5px; }

        .ubv-pay-box { border: 1.5px solid #000; display: flex; margin-top: 4px; }
        .ubv-pay-left { flex: 0 0 38%; padding: 8px 10px; border-right: 1.5px solid #000; font-size: 9px; line-height: 1.8; }
        .ubv-pay-right { flex: 1; padding: 8px 10px; }
        .ubv-pay-row { display: flex; gap: 4px; }
        .ubv-pay-lbl { font-weight: 700; min-width: 95px; white-space: nowrap; }
        .ubv-fare-row { display: flex; justify-content: space-between; font-size: 9.5px; padding: 1px 0; }
        .ubv-fare-total { border-top: 1.5px solid #000; margin-top: 4px; padding-top: 4px; font-weight: 800; font-size: 12px; }
        .ubv-footer-p1 { text-align: center; font-size: 7.5px; color: #333; padding: 6px 15mm 8px; border-top: 1px solid #aaa; margin-top: auto; }

        .ubv-terms-title { text-align: center; font-size: 18px; font-weight: 700; text-decoration: underline; margin: 10px 0; }
        .ubv-terms-cols { column-count: 2; column-gap: 16px; font-size: 7.5px; line-height: 1.48; text-align: justify; }
        .ubv-terms-cols p { margin: 0 0 5px; break-inside: avoid; }
        .ubv-terms-cols ul { margin: 2px 0 4px 14px; padding: 0; }
        .ubv-danger { margin-top: 6px; font-size: 8.5px; line-height: 1.45; display: flex; border: 1px solid #333; padding: 6px; gap: 8px; align-items: center; }
        .ubv-danger ul { margin: 2px 0 0 14px; padding: 0; }
        .ubv-pf-brand { display: flex; align-items: flex-end; padding: 8px 15mm 4px; gap: 10px; }
        .ubv-pf-brand img { height: 50px; display: block; }
        .ubv-pf-line { flex: 1; }
        .ubv-pf-slogan { text-align: right; font-size: 13px; font-weight: 700; letter-spacing: .5px; color: #1a1a2e; padding-bottom: 4px; }
        .ubv-pf-hr { border: none; border-top: 1.5px solid #0073BB; margin: 0; }
        .ubv-pf-sales { padding: 5px 15mm 4px; font-size: 8px; line-height: 1.7; }
        .ubv-pf-contact { background: #0073BB; color: #fff; padding: 5px 15mm; font-size: 8.5px; text-align: center; }

        @page { size: A4; margin: 0; }
        @media print {
          .ubv-actions, .ubv-search-screen { display: none !important; }
          .ubv-root { background: #fff !important; }
          .ubv-scroll { padding: 0 !important; overflow: visible !important; }
          .ubv-page { box-shadow: none !important; margin: 0 !important; width: 210mm !important; page-break-after: always; }
          .ubv-page:last-child { page-break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      {!record ? (
        <>
          <UsBanglaHeader
            user={user}
            activeNav="manage"
            onHome={() => setMode("landing")}
            onLogin={() => setMode("login")}
            onVerify={() => setMode("verify")}
            onLogout={() => void handleLogout()}
          />
          <div className="ubv-search-screen">
            <div className="ubv-search-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ubv-search-logo" src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines" />
              <h2 className="ubv-search-title">Verify US-Bangla Airlines Ticket</h2>
              <p className="ubv-search-note">Enter Booking Reference or Passport Number to retrieve your e-ticket.</p>
              {searched && !loading && errorMsg && <div className="ubv-err">{errorMsg}</div>}
              <form
                className="ubv-search-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!keyword.trim()) return;
                  void runSearch({ q: keyword.trim() });
                }}
              >
                <input
                  type="text"
                  placeholder="Booking Reference or Passport Number"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Checking..." : "Verify Ticket"}
                </button>
              </form>
            </div>
          </div>
          <UsBanglaFooter />
        </>
      ) : (
        <>
          <div className="ubv-actions">
            <button type="button" className="ubv-btn" style={{ background: "#495057" }} onClick={() => { setRecord(null); setSearched(false); }}>
              &larr; Check Another
            </button>
            <button type="button" className="ubv-btn" style={{ background: "#0b1953" }} onClick={() => setMode("landing")}>
              Home
            </button>
            <button type="button" className="ubv-btn" style={{ background: "#0d6efd" }} onClick={() => window.print()}>
              Print / Save PDF
            </button>
          </div>

          <div className="ubv-scroll">
            {/* PAGE 1: E-TICKET */}
            <div className="ubv-page" style={{ paddingTop: 32 }}>
              <div className="ubv-page-aria">
                <div className="ubv-topbar" />
                <div className="ubv-hdr">
                  <div className="ubv-hdr-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines" />
                  </div>
                  <div>
                    <div className="ubv-hdr-eticket">e-ticket</div>
                    {hasValue(bookingRef) && (
                      <div className="ubv-bref-wrap">
                        <span className="ubv-bref-lbl">Booking reference #</span>
                        <span className="ubv-bref-val">{bookingRef}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="ubv-pin">
                {/* Passenger Table */}
                <table className="ubv-tb">
                  <thead>
                    <tr>
                      <th className="ubv-left">Passenger Name</th>
                      <th>Ticket Number</th>
                      <th>SSR Code / Passenger Info</th>
                      <th>Pax. type</th>
                      <th>Contact</th>
                      <th>Passport Number</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passengers.length > 0 ? (
                      passengers.map((p, i) => (
                        <tr key={i}>
                          <td className="ubv-bld ubv-left">
                            {`${str(p.title)} ${str(p.name).toUpperCase()}`.trim()}
                          </td>
                          <td className="ubv-mono">{str(p.ticketNumber)}</td>
                          <td>{str(p.ssrCode || p.passengerInfo)}</td>
                          <td>{str(p.passengerType) || "Adult(s)"}</td>
                          <td>{str(p.contact)}</td>
                          <td>{str(p.passportNumber) || record.passportNumber || ""}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="ubv-bld ubv-left">{(record.fullName || "").toUpperCase()}</td>
                        <td className="ubv-mono">{record.refNumber || ""}</td>
                        <td></td>
                        <td>Adult(s)</td>
                        <td></td>
                        <td>{record.passportNumber || ""}</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Travel Note */}
                <div className="ubv-tnote">
                  <div style={{ fontWeight: 800, fontSize: 10, marginBottom: 2 }}>Travel Note:</div>
                  <p>- Check-in counter opens 1:30 hour (Domestic) and 3:00 hour (International) prior to flight departure and closes 30 minutes before of Domestic and 60 minutes before of international flight departure time.</p>
                  <p>- Passenger fails to report at check-in before closure time shall be considered as No-Show and refused to board on the same flight.</p>
                  <p>- Please report check-in counter with valid photo ID for Domestic and valid travel pass / passport with at least six months validity for international journey.</p>
                  <p>- Once the boarding pass is issued / printed, respected passengers&apos; coupon is considered as used, no further voluntary refund / re-issuance claim is acceptable.</p>
                  <p>- Boarding gate closes 20 minutes before of Domestic and 30 minutes before of international flight departure time.</p>
                  <p>- Check-in baggage applicable as per fare rule and maximum within two pieces. Hand carry bag shall not exceed 15 lbs. or 7 Kg.</p>
                  <p>- After ticket issuance Passenger name or identity change / Transfer / Re-route / Endorsement etc. are not allowed.</p>
                  <p>- During re-issuance / flight change, Fare value cannot be downgraded or refunded than original ticket price.</p>
                  <p>- Ancillary&apos;s charges/fees/taxes are Non-changeable, Non-refundable and Non-transferable.</p>
                  <p>- For further details, please visit : www.usbair.com</p>
                </div>

                {/* Travel Itinerary */}
                <div className="ubv-sec-title">Travel Itinerary</div>
                <table className="ubv-tb">
                  <thead>
                    <tr>
                      <th>Flight</th>
                      <th>Check-in</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Departure</th>
                      <th>Arrival</th>
                      <th>Dep.<br />terminal</th>
                      <th>Arr.<br />terminal</th>
                      <th>Cabin</th>
                      <th>Status</th>
                      <th>Fleet Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((f, i) => (
                      <tr key={i}>
                        <td className="ubv-bld">{str(f.flightNumber || f.flightNo || f.flight)}</td>
                        <td>{str(f.checkInTime)}</td>
                        <td className="ubv-left">
                          <strong>{str(f.fromName)}</strong>
                          {hasValue(str(f.fromCode)) ? <><br />({str(f.fromCode)})</> : null}
                        </td>
                        <td className="ubv-left">
                          <strong>{str(f.toName)}</strong>
                          {hasValue(str(f.toCode)) ? <><br />({str(f.toCode)})</> : null}
                        </td>
                        <td>
                          <strong>{str(f.departureDate || f.depDate)}</strong>
                          <br />
                          {str(f.departureTime)}
                        </td>
                        <td>
                          <strong>{str(f.arrivalDate || f.arrDate)}</strong>
                          <br />
                          {str(f.arrivalTime)}
                        </td>
                        <td>{str(f.departureTerminal) || "-"}</td>
                        <td>{str(f.arrivalTerminal) || "-"}</td>
                        <td>{str(f.cabin) || "Economy"}</td>
                        <td>{str(f.status) || "OK"}</td>
                        <td style={{ fontSize: 7.5 }}>{str(f.fleetInfo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Baggage and Fare Details */}
                {passengers.length > 0 && (
                  <>
                    <div className="ubv-sec-title">Baggage and Fare Details</div>
                    <table className="ubv-tb">
                      <thead>
                        <tr>
                          <th>Trip segment</th>
                          <th>Pax. type</th>
                          <th>Pax. name</th>
                          <th>Bag. allowance</th>
                          <th>Fare code</th>
                          <th>Curr.</th>
                          <th>Base fare</th>
                          <th>Tax &amp; s/c</th>
                          <th>Tkt. fare</th>
                          <th>Total fare</th>
                        </tr>
                      </thead>
                      <tbody>
                        {passengers.map((p, i) => (
                          <tr key={i}>
                            {i === 0 && (
                              <>
                                <td rowSpan={passengers.length} className="ubv-bld">{tripSeg}</td>
                                <td rowSpan={passengers.length}>{str(p.passengerType) || "Adult(s)"}</td>
                              </>
                            )}
                            <td className="ubv-bld ubv-rgt" style={{ whiteSpace: "nowrap" }}>
                              {str(p.name).toUpperCase()}
                            </td>
                            <td className="ubv-bld">{str(p.baggageAllowance)}</td>
                            {i === 0 && (
                              <>
                                <td rowSpan={passengers.length}>{str(p.fareCode)}</td>
                                <td rowSpan={passengers.length}>{str(p.currency) || "BDT"}</td>
                              </>
                            )}
                            <td className="ubv-rgt">{money(p.baseFare)}</td>
                            <td className="ubv-rgt">{money(p.tax)}</td>
                            <td className="ubv-rgt">{money(p.ticketFare)}</td>
                            {i === 0 && (
                              <td rowSpan={passengers.length} className="ubv-rgt ubv-bld">{money(totalAll)}</td>
                            )}
                          </tr>
                        ))}
                        <tr style={{ fontWeight: 700, borderTop: "1px solid #999" }}>
                          <td colSpan={9} className="ubv-rgt" style={{ fontSize: 10 }}><strong>Total amount</strong></td>
                          <td className="ubv-rgt ubv-bld" style={{ fontSize: 10 }}>{money(totalAll)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </>
                )}

                {/* Fare Rules */}
                {fareRules.length > 0 && (
                  <>
                    <div className="ubv-sec-title">Fare Rules</div>
                    <table className="ubv-tb">
                      <thead>
                        <tr>
                          <th>Trip segment</th>
                          <th>Fare validity</th>
                          <th>Change fees **</th>
                          <th>Refund fees **</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fareRules.map((fr, i) => (
                          <tr key={i}>
                            <td className="ubv-bld">{str(fr.segment)}</td>
                            <td style={{ fontSize: 8 }}>
                              {hasValue(str(fr.validityNotBefore)) && <>Not valid before {str(fr.validityNotBefore)}<br /></>}
                              {hasValue(str(fr.validityNotAfter)) && <>Not valid after {str(fr.validityNotAfter)}</>}
                            </td>
                            <td className="ubv-left" style={{ fontSize: 7.5 }}>
                              {hasValue(str(fr.changeBefore24Hours)) && <>Before 24 hour(s) of departure {money(fr.changeBefore24Hours)} BDT*<br /></>}
                              {hasValue(str(fr.changeWithin24Hours)) && <>Within 24 hour(s) of departure {money(fr.changeWithin24Hours)} BDT*<br /></>}
                              {hasValue(str(fr.changeAfterDeparture)) && <>After departure or no-show {money(fr.changeAfterDeparture)} BDT*</>}
                            </td>
                            <td className="ubv-left" style={{ fontSize: 7.5 }}>
                              {hasValue(str(fr.refundBefore24Hours)) && <>Before 24 hour(s) of departure {money(fr.refundBefore24Hours)} BDT*<br /></>}
                              {hasValue(str(fr.refundWithin24Hours)) && <>Within 24 hour(s) of departure {money(fr.refundWithin24Hours)} BDT*<br /></>}
                              {hasValue(str(fr.refundAfterDeparture)) && <>After departure or no-show {money(fr.refundAfterDeparture)} BDT*</>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ fontSize: 8, color: "#333", padding: "4px 0", lineHeight: 1.5 }}>
                      (*) Please note this is a total amount per passenger.<br />
                      (**) In the case of modification of several trips, the highest penalty on all trips will be applied.
                    </div>
                  </>
                )}

                {/* Payment Receipt */}
                <div className="ubv-sec-title">Payment Receipt</div>
                <div className="ubv-pay-box">
                  <div className="ubv-pay-left">
                    <div className="ubv-pay-row"><span className="ubv-pay-lbl">Payment mode</span><span>:</span><span>{str(payment.paymentMode) || "In account"}</span></div>
                    {hasValue(issueDate) && <div className="ubv-pay-row"><span className="ubv-pay-lbl">Date of issue</span><span>:</span><span>{issueDate}</span></div>}
                    {hasValue(placeOfIssue) && <div className="ubv-pay-row"><span className="ubv-pay-lbl">Place of issue</span><span>:</span><span>{placeOfIssue}</span></div>}
                    {hasValue(issuedBy) && <div className="ubv-pay-row"><span className="ubv-pay-lbl">Ticket issued by</span><span>:</span><span>{issuedBy}</span></div>}
                  </div>
                  <div className="ubv-pay-right">
                    <div className="ubv-fare-row"><span><strong>Base fare total amount</strong></span><span>{money(payment.baseFareTotal ?? totalBase)} BDT</span></div>
                    <div className="ubv-fare-row"><span><strong>Tax &amp; surcharges total fees</strong></span><span>{money(payment.taxTotal ?? totalTax)} BDT</span></div>
                    {taxBreakdownStr && <div style={{ fontSize: 7.5, color: "#444", padding: "0 0 2px 4px" }}>{taxBreakdownStr}</div>}
                    <div className="ubv-fare-row ubv-fare-total"><span>Total ticket fare amount</span><span>{money(payment.totalFare ?? totalAll)} BDT</span></div>
                    <div className="ubv-fare-row"><span>Other fees*</span><span>{money(payment.otherFees ?? 0)} BDT</span></div>
                    <div style={{ fontSize: 7.5, color: "#666", marginTop: 4, fontStyle: "italic" }}>* not included in the total ticket fare amount</div>
                  </div>
                </div>
              </div>

              <div className="ubv-footer-p1">
                Us-bangla Airlines : 77, Sohrawardi Avenue, Baridhara Diplomatic Zone, Dhaka - 1212, Bangladesh
                | E-mail: info@usbair.com | Hotline : 13605 | www.usbair.com
              </div>
            </div>

            {/* PAGE 2: TERMS AND CONDITIONS */}
            <div className="ubv-page">
              <div className="ubv-topbar" />
              <div className="ubv-pin" style={{ paddingTop: 28 }}>
                <div className="ubv-terms-title">Terms and Conditions</div>

                <table className="ubv-tb ubv-teams" style={{ marginBottom: 2 }}>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ background: "rgb(220 221 223)" }}>Flight Type</th>
                      <th colSpan={2} style={{ background: "rgb(220 221 223)" }}>Check-In Counter</th>
                    </tr>
                    <tr>
                      <th>Open</th>
                      <th>Close</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="ubv-left">International</td>
                      <td>3 Hours Before Departure (STD)</td>
                      <td>60 Minutes Before Departure (STD)</td>
                    </tr>
                    <tr>
                      <td className="ubv-left">Domestic</td>
                      <td>1 Hour Before Departure (STD)</td>
                      <td>30 Minutes Before Departure (STD)</td>
                    </tr>
                  </tbody>
                </table>
                <div style={{ fontSize: 7.5, color: "#555", textAlign: "right", margin: "2px 0 6px" }}>STD: Standard time of Departure</div>

                <table className="ubv-tb ubv-teams" style={{ marginBottom: 8 }}>
                  <tbody>
                    <tr>
                      <td rowSpan={4} className="ubv-left ubv-bld" style={{ width: "18%" }}>Dimensions and Weights<br />of Baggage on<br />all ticket classes</td>
                      <td rowSpan={3} className="ubv-bld">Cabin Bag</td>
                      <td className="ubv-bld">Boeing 737-800</td>
                      <td className="ubv-left" style={{ fontSize: 8 }}>The sum of all dimensions (L+B+H) must not exceed 115 cm or 46 inches / Max weight 7 kgs</td>
                    </tr>
                    <tr>
                      <td className="ubv-bld">Dash8-Q400</td>
                      <td className="ubv-left" style={{ fontSize: 8 }}>The sum of all dimensions (L+B+H) must not exceed 72 cm or 28 inches / Max weight 7 kgs</td>
                    </tr>
                    <tr>
                      <td className="ubv-bld">ATR 72-600</td>
                      <td className="ubv-left" style={{ fontSize: 8 }}>The sum of all dimensions (L+B+H) must not exceed 72 cm or 28 inches / Max weight 7 kgs</td>
                    </tr>
                    <tr>
                      <td className="ubv-bld">Check-in Bag</td>
                      <td className="ubv-bld">All Fleets</td>
                      <td className="ubv-left" style={{ fontSize: 8 }}>The sum of all dimensions (L+B+H) must not exceed 158 cm or 62 inches / Max weight 30 kgs</td>
                    </tr>
                  </tbody>
                </table>

                <div className="ubv-terms-cols">
                  <p>1. As used in this contract &lsquo;ticket&rsquo; means this passenger ticket and baggage checks, or the itinerary/receipt if applicable, in the case of an electronic ticket. &lsquo;We&rsquo; or &lsquo;us&rsquo; means US-BANGLA AIRLINES.</p>
                  <p>2. &lsquo;Warsaw Convention&rsquo; means the Convention for the Unification of certain Rules Relating to International carriage by Air signed at Warsaw, 12th October 1929, or as amended at the Hague, 28th September 1955.</p>
                  <p>3. Baggage checked during boarding will be delivered to the bearer of the baggage check. Damaged or lost baggage must be reported in writing immediately on arrival.</p>
                  <p>4. This ticket is good for carriage for 90 days for domestic travels and 150 days for international travels from the date of issue unless otherwise stated.</p>
                  <p>5. Carrier reserves the right to refuse carriage of any passenger who acquired a ticket in violation of applicable law or carrier&apos;s tariffs.</p>
                  <p>6. Failure to use the ticket within the specified validity renders it void with no refund unless otherwise stated in fare rules.</p>
                  <p>7. Free baggage allowance is stated on the ticket; excess baggage is charged per applicable tariff.</p>
                  <p><strong>8. CABIN BAGGAGE ALLOWANCE:</strong> You may carry a handbag, overcoat, umbrella, laptop, small camera, reading material, infant&apos;s food, collapsible wheelchair, and mobile phone free of charge.</p>
                  <p><strong>9. GENERAL INFORMATION:</strong> Please lock your baggage. We are not liable for fragile, perishable, valuable items, cash, passports, or electronic devices in checked baggage.</p>
                  <p><strong>10. IDENTIFICATION OF PASSENGERS:</strong> Valid photo ID is required at check-in.</p>
                  <p><strong>11. CHANGE OF ITINERARY:</strong> Contact your agent or reservations office to change travel plans.</p>
                  <p><strong>12. UNAUTHORIZED TICKETS:</strong> Tickets must be purchased from US-Bangla Airlines or authorized travel agents.</p>
                  <p>13. International journeys may be governed by the Montreal Convention or Warsaw Convention.</p>
                  <p>14. Passengers are responsible for obtaining valid passports, visas, and required travel documents.</p>
                  <p>15. Ticket is strictly non-transferable. Name changes are not permitted after issuance.</p>
                  <p>16. US-Bangla Airlines reserves the right to change schedule, route, or aircraft type without prior notice.</p>
                  <p><strong>17. TAXES &amp; SURCHARGES:</strong> Government imposed taxes and fees are included in the fare or shown separately in the TAX box.</p>
                  <p><strong>18. WEATHER ADVISORY:</strong> Please call flight information prior to proceeding to the airport during adverse weather.</p>
                </div>

                <div className="ubv-danger">
                  <div style={{ width: "50%" }}>
                    <div style={{ fontWeight: 700, fontSize: 9.5, marginBottom: 3 }}>19. RESTRICTED AND DANGEROUS ARTICLES IN BAGGAGE</div>
                    <p style={{ margin: "0 0 3px" }}>Dangerous goods as defined in the IATA Dangerous Goods Regulations shall not be carried in baggage:</p>
                    <ul>
                      <li>Briefcases with installed alarm or pyrotechnic devices</li>
                      <li>Explosives, munitions, fireworks, firearms or weapons</li>
                      <li>Flammable, non-flammable and poisonous gases</li>
                      <li>Flammable liquids such as lighter or heating fuels</li>
                      <li>Flammable solids, matches and easily ignited articles</li>
                      <li>Oxidizing substances, poisons and infectious materials</li>
                      <li>Radioactive materials, corrosives and magnetized materials</li>
                    </ul>
                  </div>
                  <div style={{ width: "50%" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/us-bangla/us-bangla-portable.png" alt="Restricted Articles" style={{ width: "100%", display: "block" }} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "auto" }}>
                <div className="ubv-pf-brand">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines" />
                  <div className="ubv-pf-line">
                    <div className="ubv-pf-slogan">HAVE A PLEASANT JOURNEY &nbsp;|&nbsp; BE WITH US</div>
                    <hr className="ubv-pf-hr" />
                  </div>
                </div>
                <div className="ubv-pf-sales">
                  <strong style={{ color: "#C62828" }}>SALES OFFICES:</strong>{" "}
                  <strong style={{ color: "#C62828" }}>DHAKA:</strong> <span style={{ color: "#0073BB" }}>01777777810-821</span>,{" "}
                  <strong style={{ color: "#C62828" }}>CHATTOGRAM:</strong> <span style={{ color: "#0073BB" }}>01777777822-828</span>,{" "}
                  <strong style={{ color: "#C62828" }}>COX&apos;S BAZAR:</strong> <span style={{ color: "#0073BB" }}>01777777841-842</span>,{" "}
                  <strong style={{ color: "#C62828" }}>SYLHET:</strong> <span style={{ color: "#0073BB" }}>01777777829-830</span>
                  <br />
                  <strong style={{ color: "#C62828" }}>JASHORE:</strong> <span style={{ color: "#0073BB" }}>01777777833-834</span>,{" "}
                  <strong style={{ color: "#C62828" }}>SAIDPUR:</strong> <span style={{ color: "#0073BB" }}>01777777844-845</span>,{" "}
                  <strong style={{ color: "#C62828" }}>RANGPUR:</strong> <span style={{ color: "#0073BB" }}>01777777847</span>,{" "}
                  <strong style={{ color: "#C62828" }}>RAJSHAHI:</strong> <span style={{ color: "#0073BB" }}>01777777850-851</span>
                </div>
                <div className="ubv-pf-contact">
                  &#9993; reservation@usbair.com &nbsp;&nbsp;|&nbsp;&nbsp;
                  &#128222; Hotline: 13605 or 01777777800-806 &nbsp;&nbsp;|&nbsp;&nbsp;
                  &#127760; usbair.com &nbsp;&nbsp;|&nbsp;&nbsp;
                  <strong>f</strong> usbair
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function UsBanglaVerify(props: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <UsBanglaVerifyInner {...props} />
    </Suspense>
  );
}
