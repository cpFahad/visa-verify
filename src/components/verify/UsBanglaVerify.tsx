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

function UsBanglaVerifyInner({ categorySlug = "us-bangla" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function runSearch(params: { id?: string; q?: string }) {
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
        setRecord(json.record);
      } else {
        setErrorMsg("No US-Bangla e-Ticket found for this Booking Reference or Passport Number.");
      }
    } catch {
      setErrorMsg("Database error while verifying ticket.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const q = searchParams.get("q") || searchParams.get("pnr") || searchParams.get("passport") || "";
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

  const bookingRef = record ? record.visaNumber || getExtra(record, "bookingRef", "pnr") || "-" : "";
  const paxName = record ? (record.fullName || "-").toUpperCase() : "";
  const status = record ? (record.status || "Issued").toUpperCase() : "";
  const placeOfIssue = record ? getExtra(record, "place_of_issue", "placeOfIssue") || "-" : "";

  let flights: Record<string, string>[] = [];
  if (record?.extraData && Array.isArray(record.extraData.flights)) {
    flights = record.extraData.flights as Record<string, string>[];
  }
  let passengers: Record<string, string>[] = [];
  if (record?.extraData && Array.isArray(record.extraData.passengers)) {
    passengers = record.extraData.passengers as Record<string, string>[];
  }

  return (
    <div className="ub-root">
      <style>{`
        .ub-root { font-family: Arial, Helvetica, sans-serif; background: #d5d5d5; color: #222; min-height: 100vh; display: flex; flex-direction: column; }
        .ub-hero { min-height: 100vh; background: linear-gradient(180deg, rgba(6,14,51,.35), rgba(6,14,51,.75)), url('/images/us-bangla/us-hero.png') center/cover no-repeat; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 36px 18px; }
        .ub-card { width: 100%; max-width: 520px; background: #fff; border-radius: 14px; box-shadow: 0 12px 36px rgba(0,0,0,.28); padding: 36px 32px; text-align: center; }
        .ub-card img { height: 58px; margin: 0 auto 16px; display: block; }
        .ub-form { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
        .ub-form input { flex: 1; min-width: 200px; padding: 12px 14px; border: 2px solid #c8ccd4; border-radius: 8px; font-size: 14px; }
        .ub-form button { padding: 12px 22px; background: #0073BB; color: #fff; border: none; border-radius: 8px; font-size: 13.5px; font-weight: 700; cursor: pointer; }
        .ub-err { background: #fff0f0; border: 1px solid #f5b7b7; color: #8f0b22; border-radius: 8px; padding: 10px 14px; font-weight: 700; font-size: 13px; margin-top: 14px; }
        .ub-actions { display: flex; gap: 10px; justify-content: center; padding: 12px; background: #fff; border-bottom: 1px solid #ccc; }
        .ub-pscroll { overflow-x: auto; padding: 18px 12px 40px; }
        .ub-page { width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; box-shadow: 0 2px 14px rgba(0,0,0,.18); }
        .ub-topbar { height: 6px; background: #0073BB; }
        .ub-pin { padding: 14px 15mm 18mm; }
        .ub-hdr { display: flex; justify-content: space-between; align-items: flex-start; border: 1px solid #aaa; padding: 12px 18px; }
        .ub-sec { font-size: 14px; font-weight: 700; color: #04235a; margin: 16px 0 6px; border-bottom: 2px solid #999; display: inline-block; }
        .ub-tbl { width: 100%; border-collapse: collapse; border: 1px solid #999; font-size: 10.5px; }
        .ub-tbl th, .ub-tbl td { border: 1px solid #999; padding: 6px 8px; text-align: center; }
        .ub-tbl th { background: #f1f5f9; font-weight: 700; }
        @media print { .ub-actions { display: none !important; } .ub-root { background: #fff; } .ub-pscroll { padding: 0; } .ub-page { box-shadow: none; margin: 0; } }
      `}</style>

      {!record ? (
        <div className="ub-hero">
          <div className="ub-card">
            <img src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines" />
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "#0073BB", marginBottom: 6 }}>
              Ticket Verification
            </h1>
            <p style={{ fontSize: 13, color: "#555" }}>
              Enter your Booking Reference (PNR), e-Ticket Number, or Passport Number to verify.
            </p>
            <form className="ub-form" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="PNR / e-Ticket / Passport No."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Checking..." : "Verify"}
              </button>
            </form>
            {searched && !loading && errorMsg && <div className="ub-err">{errorMsg}</div>}
          </div>
        </div>
      ) : (
        <>
          <div className="ub-actions">
            <button
              type="button"
              onClick={() => {
                setRecord(null);
                setSearched(false);
              }}
              style={{ padding: "8px 16px", background: "#495057", color: "#fff", border: "none", borderRadius: 5, fontWeight: 700, cursor: "pointer" }}
            >
              &larr; Search Again
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              style={{ padding: "8px 16px", background: "#0d6efd", color: "#fff", border: "none", borderRadius: 5, fontWeight: 700, cursor: "pointer" }}
            >
              Print / Save PDF
            </button>
          </div>
          <div className="ub-pscroll">
            <div className="ub-page">
              <div className="ub-topbar" />
              <div className="ub-pin">
                <div className="ub-hdr">
                  <img src="/images/us-bangla/us-bangla-logo.png" alt="US-Bangla Airlines" style={{ height: 56 }} />
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "#0073BB", lineHeight: 1 }}>e-Ticket</div>
                    <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>Booking Reference (PNR)</div>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{bookingRef}</div>
                    <div style={{ fontSize: 11, fontWeight: 700 }}>{paxName}</div>
                    <div style={{ fontSize: 9.5, fontWeight: 700, color: "#0073BB" }}>{status}</div>
                  </div>
                </div>

                <div className="ub-sec">Booking Details</div>
                <table className="ub-tbl">
                  <thead>
                    <tr>
                      <th>Booking Ref</th>
                      <th>Issue Date</th>
                      <th>Place of Issue</th>
                      <th>Passport Number</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{bookingRef}</td>
                      <td>{record.issueDate || ""}</td>
                      <td>{placeOfIssue}</td>
                      <td>{record.passportNumber || ""}</td>
                      <td>{status}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="ub-sec">Passenger Details</div>
                <table className="ub-tbl">
                  <thead>
                    <tr>
                      <th>Passenger Name</th>
                      <th>Ticket Number</th>
                      <th>Type</th>
                      <th>Nationality</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passengers.length > 0 ? (
                      passengers.map((p, i) => (
                        <tr key={i}>
                          <td>{p.name || paxName}</td>
                          <td>{p.ticketNumber || record.refNumber || ""}</td>
                          <td>{p.type || "ADULT"}</td>
                          <td>{record.nationality || ""}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td>{paxName}</td>
                        <td>{record.refNumber || bookingRef}</td>
                        <td>ADULT</td>
                        <td>{record.nationality || ""}</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="ub-sec">Flight Itinerary</div>
                <table className="ub-tbl">
                  <thead>
                    <tr>
                      <th>Flight</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Departure</th>
                      <th>Arrival</th>
                      <th>Class</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.length > 0 ? (
                      flights.map((f, i) => (
                        <tr key={i}>
                          <td>{f.flightNo || f.flight || ""}</td>
                          <td>{f.from || f.fromCode || ""}</td>
                          <td>{f.to || f.toCode || ""}</td>
                          <td>{f.departure || f.depDate || ""}</td>
                          <td>{f.arrival || f.arrDate || ""}</td>
                          <td>{f.cabin || f.class || "Economy"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td>{getExtra(record, "flight_no") || "BS"}</td>
                        <td>{getExtra(record, "from_city")}</td>
                        <td>{getExtra(record, "to_city")}</td>
                        <td>{record.issueDate || ""}</td>
                        <td>{record.expireDate || ""}</td>
                        <td>Economy</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div style={{ marginTop: 26, borderTop: "1px solid #ccc", paddingTop: 10, fontSize: 10, color: "#555" }}>
                  <strong>Notice:</strong> Carriage and other services provided by US-Bangla
                  Airlines are subject to conditions of carriage. Please arrive at the airport at
                  least 3 hours prior to international departure.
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
