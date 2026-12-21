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

function AlbaniaVerifyInner() {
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
      const qs = new URLSearchParams({ service: "albania" });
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
        <div className="bg-[#a51c30] px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-85">
            Republic of Albania
          </p>
          <h1 className="mt-1 text-xl font-bold">e-Visa Verification</h1>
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
              Passport Number
            </label>
            <input
              type="text"
              value={passport}
              onChange={(e) => setPassport(e.target.value)}
              placeholder="e.g. A12345678"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-[#a51c30]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Visa Number (optional)
            </label>
            <input
              type="text"
              value={visaNumber}
              onChange={(e) => setVisaNumber(e.target.value)}
              placeholder="e.g. ALB-2026-001"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-[#a51c30]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#a51c30] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#8c1627] disabled:opacity-60"
          >
            {loading ? "Checking..." : "Verify Visa"}
          </button>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {record && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
              <div className="font-bold text-emerald-800">
                Status: {record.status || "Valid"}
              </div>
              <div><strong>Full Name:</strong> {record.fullName || "—"}</div>
              <div><strong>Passport No:</strong> {record.passportNumber || "—"}</div>
              <div><strong>Visa No:</strong> {record.visaNumber || "—"}</div>
              <div><strong>Nationality:</strong> {record.nationality || "—"}</div>
              <div><strong>Visa Type:</strong> {record.visaType || "—"}</div>
              <div><strong>Valid From:</strong> {record.issueDate || "—"}</div>
              <div><strong>Valid Until:</strong> {record.expireDate || "—"}</div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function AlbaniaVerify() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <AlbaniaVerifyInner />
    </Suspense>
  );
}
