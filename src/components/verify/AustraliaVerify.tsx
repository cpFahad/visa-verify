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
}

function AustraliaVerifyInner() {
  const searchParams = useSearchParams();
  const [passport, setPassport] = useState(searchParams.get("passport") || "");
  const [visaNumber, setVisaNumber] = useState(searchParams.get("visa") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runVerify(params: { id?: string; passport?: string; visa?: string }) {
    setLoading(true);
    setError("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ service: "australia" });
      if (params.id) qs.set("id", params.id);
      if (params.passport) qs.set("passport", params.passport);
      if (params.visa) qs.set("visa", params.visa);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Visa record not found.");
        return;
      }
      setRecord(data.record);
    } catch {
      setError("Network error while verifying visa.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport") || "";
    const v = searchParams.get("visa") || "";
    if (id || p || v) {
      runVerify({ id, passport: p, visa: v });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-[#003366] px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-85">
            Australian Government · Department of Home Affairs
          </p>
          <h1 className="mt-1 text-xl font-bold">Visa Verification (VEVO)</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runVerify({ passport: passport.trim(), visa: visaNumber.trim() });
          }}
          className="space-y-4 p-6"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Document / Passport Number
            </label>
            <input
              type="text"
              value={passport}
              onChange={(e) => setPassport(e.target.value)}
              placeholder="e.g. A12345678"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-[#003366]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Visa Grant Number (optional)
            </label>
            <input
              type="text"
              value={visaNumber}
              onChange={(e) => setVisaNumber(e.target.value)}
              placeholder="e.g. 0123456789012"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-[#003366]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#003366] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#002244] disabled:opacity-60"
          >
            {loading ? "Checking..." : "Check Visa Status"}
          </button>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {record && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
              <div className="font-bold text-emerald-800">
                Visa Status: {record.status || "In Effect"}
              </div>
              <div><strong>Family / Full Name:</strong> {record.fullName || "—"}</div>
              <div><strong>Passport No:</strong> {record.passportNumber || "—"}</div>
              <div><strong>Visa Grant No:</strong> {record.visaNumber || "—"}</div>
              <div><strong>Nationality:</strong> {record.nationality || "—"}</div>
              <div><strong>Visa Subclass / Type:</strong> {record.visaType || "—"}</div>
              <div><strong>Grant Date:</strong> {record.issueDate || "—"}</div>
              <div><strong>Must Not Arrive After:</strong> {record.expireDate || "—"}</div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function AustraliaVerify() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <AustraliaVerifyInner />
    </Suspense>
  );
}
