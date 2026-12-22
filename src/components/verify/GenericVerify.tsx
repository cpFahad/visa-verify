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
  applicantImage?: { url?: string };
}

function GenericVerifyInner({
  categorySlug,
  title,
}: {
  categorySlug: string;
  title: string;
}) {
  const searchParams = useSearchParams();
  const [passport, setPassport] = useState(searchParams.get("passport") || "");
  const [visaNumber, setVisaNumber] = useState(
    searchParams.get("visa") || searchParams.get("permit_number") || ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runVerify(params: {
    id?: string;
    passport?: string;
    visa?: string;
  }) {
    setLoading(true);
    setError("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.passport) qs.set("passport", params.passport);
      if (params.visa) qs.set("visa", params.visa);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "No matching record found.");
        return;
      }
      setRecord(data.record);
    } catch {
      setError("Network error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id") || "";
    const p = searchParams.get("passport") || "";
    const v =
      searchParams.get("visa") || searchParams.get("permit_number") || "";
    if (id || p || v) {
      runVerify({ id, passport: p, visa: v });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-900 px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">
            Official Verification Portal
          </p>
          <h1 className="mt-1 text-xl font-bold">{title}</h1>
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Visa / Permit / Ref Number (optional)
            </label>
            <input
              type="text"
              value={visaNumber}
              onChange={(e) => setVisaNumber(e.target.value)}
              placeholder="Enter document number"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-black outline-none focus:border-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? "Checking..." : "Verify Document"}
          </button>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {record && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="font-bold text-emerald-800">
                    Status: {record.status || "Valid"}
                  </div>
                  {([
                    ["Full Name", record.fullName],
                    ["Passport No", record.passportNumber],
                    ["Document No", record.visaNumber || record.refNumber],
                    ["Nationality", record.nationality],
                    ["Type", record.visaType],
                    ["Issue Date", record.issueDate],
                    ["Expiry Date", record.expireDate],
                  ] as [string, string | undefined][])
                    .filter(([, v]) => hasValue(v))
                    .map(([lbl, v]) => (
                      <div key={lbl}><strong>{lbl}:</strong> {v}</div>
                    ))}
                </div>
                {record.applicantImage?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={record.applicantImage.url}
                    alt={record.fullName || "Applicant"}
                    className="h-24 w-20 shrink-0 rounded-lg border border-emerald-200 object-cover"
                  />
                ) : null}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function GenericVerify({
  categorySlug,
  title,
}: {
  categorySlug: string;
  title: string;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <GenericVerifyInner categorySlug={categorySlug} title={title} />
    </Suspense>
  );
}
