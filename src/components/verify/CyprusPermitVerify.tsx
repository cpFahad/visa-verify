"use client";

import { useState, useEffect, Suspense } from "react";
import { hasValue } from "@/lib/field-utils";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  fullName?: string;
  passportNumber?: string;
  nationality?: string;
  issueDate?: string;
  status?: string;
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

function CyprusPermitVerifyInner({ categorySlug = "cyprus-permit" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [passportNo, setPassportNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(q: string) {
    setLoading(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const res = await fetch(`/api/verify?${new URLSearchParams({ category: categorySlug, q }).toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMsg("No application found with the provided Passport Number.");
        return;
      }
      setRecord(data.record);
    } catch {
      setErrorMsg("Server error while tracking application.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const q = (searchParams.get("passport") || searchParams.get("q") || "").trim();
    if (id) {
      setLoading(true);
      fetch(`/api/verify?${new URLSearchParams({ category: categorySlug, id }).toString()}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.ok && d.record) setRecord(d.record);
          else setErrorMsg("No application found.");
        })
        .finally(() => setLoading(false));
    } else if (q) {
      setPassportNo(q);
      runSearch(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="cp-root">
      <style>{`
        .cp-root { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f7fa; color: #333; line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
        .cp-root * { box-sizing: border-box; }
        .cp-header { background: linear-gradient(135deg, #1a3a5c 0%, #2c5f8a 100%); color: #fff; padding: 20px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.15); }
        .cp-inner { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
        .cp-hero { background: linear-gradient(135deg, #1a3a5c 0%, #0d2137 100%); color: #fff; padding: 60px 20px; text-align: center; }
        .cp-hero h1 { font-size: 2.3em; margin: 0 0 14px; font-weight: 700; }
        .cp-main { max-width: 1200px; width: 100%; margin: 0 auto; padding: 40px 20px; flex: 1; }
        .cp-box { background: #fff; border-radius: 10px; padding: 30px; margin-bottom: 30px; box-shadow: 0 2px 15px rgba(0,0,0,0.06); }
        .cp-alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px 20px; margin-bottom: 30px; border-radius: 6px; display: flex; gap: 12px; color: #856404; }
        .cp-btn { padding: 12px 40px; background: linear-gradient(135deg, #1a3a5c 0%, #2c5f8a 100%); color: #fff; border: none; border-radius: 6px; font-size: 1.05em; font-weight: 600; cursor: pointer; }
        .cp-footer { background: #1a1a2e; color: #ccd; padding: 40px 0 20px; margin-top: auto; }
        .cp-fgrid { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: flex; flex-wrap: wrap; gap: 30px; }
      `}</style>

      <header className="cp-header">
        <div className="cp-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <div style={{ width: 64, height: 42, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>CP</div>
            <span style={{ fontSize: "1.3em", fontWeight: 600 }}>Cyprus Permit Verification</span>
          </div>
          <nav style={{ display: "flex", gap: 22, fontSize: "0.95em" }}>
            <a href="#top" style={{ color: "#fff", textDecoration: "none" }}>Home</a>
            <a href="#track" style={{ color: "#fff", textDecoration: "none" }}>Track Application</a>
            <a href="#assist" style={{ color: "#fff", textDecoration: "none" }}>Contact</a>
          </nav>
        </div>
      </header>

      <section className="cp-hero">
        <h1>Track Your Cyprus Permit Application</h1>
        <p style={{ fontSize: "1.1em", opacity: 0.9, maxWidth: 600, margin: "0 auto" }}>Enter your Passport Number to check the current status of your permit application.</p>
      </section>

      <main className="cp-main">
        <div className="cp-box">
          <h2 style={{ color: "#1a3a5c", margin: "0 0 12px" }}>What is the status of my application?</h2>
          <p style={{ color: "#555", margin: 0 }}>After you submit your application for the Cyprus Permit, you can use our online tracking service to check your application status. To track your application, you need your <strong>Passport Number</strong>.</p>
        </div>

        <div className="cp-alert">
          <span style={{ fontSize: "1.4em" }}>⚠</span>
          <div>
            <strong>Important</strong>
            <div>Processing time for permit applications is typically 10-15 working days and may vary depending on the application type and current workload.</div>
          </div>
        </div>

        <div className="cp-box" id="track">
          <h2 style={{ color: "#1a3a5c", margin: "0 0 20px", textAlign: "center" }}>Track Your Application</h2>
          {!record && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (passportNo.trim()) runSearch(passportNo.trim());
              }}
              style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-end", justifyContent: "center" }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <label htmlFor="cp-pp" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Passport No. <span style={{ color: "#dc3545" }}>*</span></label>
                <input id="cp-pp" type="text" value={passportNo} onChange={(e) => setPassportNo(e.target.value)} required style={{ width: "100%", padding: "12px 15px", border: "2px solid #ddd", borderRadius: 6, fontSize: "1em", color: "#000", background: "#fff" }} />
                <div style={{ fontSize: "0.82em", color: "#888", marginTop: 4 }}>Your passport number as provided during application.</div>
              </div>
              <button type="submit" disabled={loading} className="cp-btn">{loading ? "Searching..." : "Submit"}</button>
            </form>
          )}

          {errorMsg && (
            <div style={{ color: "#721c24", background: "#f8d7da", border: "1px solid #f5c6cb", padding: 15, marginTop: 20, borderRadius: 4 }}>
              {errorMsg}
            </div>
          )}

          {record && (
            <div style={{ color: "#155724", background: "#d4edda", border: "1px solid #c3e6cb", padding: 20, borderRadius: 6 }}>
              <h3 style={{ margin: "0 0 12px", color: "#155724" }}>Visa Application Status</h3>
              {([
                ["Name", pick(record, ["fullName"], ["full_name"])],
                ["Passport Number", pick(record, ["passportNumber"], ["passport_number"])],
                ["Nationality", pick(record, ["nationality"], ["nationality"])],
                ["Issue Date", pick(record, ["issueDate"], ["issue_date"])],
                ["Valid Until", pick(record, [], ["enter_until"])],
                ["Purpose of Permit", pick(record, [], ["purpose_of_permit"])],
              ] as [string, string][])
                .filter(([, val]) => hasValue(val))
                .map(([lbl, val]) => (
                  <p key={lbl} style={{ margin: "4px 0" }}><strong>{lbl}:</strong> {val}</p>
                ))}
              <p style={{ margin: "4px 0" }}><strong>Status:</strong> {pick(record, ["status"], ["status"]) || "Approved / Valid"}</p>
              <button type="button" onClick={() => setRecord(null)} style={{ marginTop: 14, padding: "8px 18px", borderRadius: 4, border: "none", background: "#155724", color: "#fff", cursor: "pointer", fontWeight: 600 }}>Track Another</button>
            </div>
          )}
        </div>

        <div className="cp-box" id="assist">
          <h2 style={{ color: "#1a3a5c", margin: "0 0 12px" }}>Assistance Desk</h2>
          <p style={{ margin: "4px 0" }}><strong>Email:</strong> support@cypruspermit.eu</p>
          <p style={{ margin: "4px 0" }}><strong>Phone:</strong> +357 22 000000</p>
          <p style={{ margin: "4px 0" }}><strong>Hours:</strong> 08:00 - 17:00, Monday - Friday</p>
        </div>
      </main>

      <footer className="cp-footer">
        <div className="cp-fgrid">
          <div style={{ flex: 1, minWidth: 220 }}><h4 style={{ color: "#fff", margin: "0 0 10px" }}>IMPORTANT INFO</h4><div style={{ fontSize: "0.9em", color: "#99a", lineHeight: 2 }}>Terms of Use<br />Privacy Policy - GDPR Compliance<br />Legal Disclaimer</div></div>
          <div style={{ flex: 1, minWidth: 220 }}><h4 style={{ color: "#fff", margin: "0 0 10px" }}>CERTIFICATIONS</h4><div style={{ display: "flex", gap: 6, flexWrap: "wrap", fontSize: "0.75em" }}>{["ISO 45001","ISO 27001","ISO 14001","ISO 9001","ISO 41001"].map((c) => <span key={c} style={{ background: "rgba(255,255,255,0.08)", padding: "4px 8px", borderRadius: 3 }}>{c}</span>)}</div></div>
          <div style={{ flex: 1, minWidth: 220 }}><h4 style={{ color: "#fff", margin: "0 0 10px" }}>CONTACT</h4><div style={{ fontSize: "0.9em", color: "#99a", lineHeight: 2 }}>support@cypruspermit.eu<br />+357 22 000000<br />08:00 - 17:00, Mon-Fri</div></div>
        </div>
        <div style={{ textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 28, paddingTop: 18, fontSize: "0.82em", color: "#777" }}>
          &copy; 2018 - 2026 Global Visa Center World. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

export function CyprusPermitVerify({ categorySlug = "cyprus-permit" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <CyprusPermitVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
