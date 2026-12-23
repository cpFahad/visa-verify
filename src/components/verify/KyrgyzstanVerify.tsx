"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { KyrgyzstanLanding } from "@/components/kyrgyzstan/KyrgyzstanLanding";
import { KyrgyzstanPermitPdf } from "@/components/kyrgyzstan/KyrgyzstanPermitPdf";
import type { KgPublicRecord } from "@/lib/kyrgyzstan/format";

function KyrgyzstanVerifyInner({
  categorySlug = "kyrgyzstan",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState<KgPublicRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function runLookup(params: {
    id?: string;
    exp?: string;
    sig?: string;
    token?: string;
    q?: string;
  }) {
    setLoading(true);
    setRecord(null);
    setErrorMessage("");
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.token) {
        qs.set("token", params.token);
      } else if (params.id) {
        qs.set("id", params.id);
        if (params.exp) qs.set("exp", params.exp);
        if (params.sig) qs.set("sig", params.sig);
      } else if (params.q) {
        qs.set("q", params.q);
      }

      const useKgApi = Boolean(params.token || (params.exp && params.sig));
      const endpoint = useKgApi
        ? `/api/kg/public-pdf?${qs.toString()}`
        : `/api/verify?${qs.toString()}`;

      const res = await fetch(endpoint);
      const json = await res.json();
      if (res.ok && json?.ok && json.record) {
        setRecord(json.record as KgPublicRecord);
      } else {
        setErrorMessage(
          json?.message || "No matching Kyrgyzstan permit record found."
        );
      }
    } catch {
      setErrorMessage("Database error while verifying record.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = (searchParams.get("token") || "").trim();
    const id = (searchParams.get("id") || "").trim();
    const exp = (searchParams.get("exp") || "").trim();
    const sig = (searchParams.get("sig") || "").trim();
    const q = (
      searchParams.get("q") ||
      searchParams.get("passport") ||
      ""
    ).trim();

    if (token) void runLookup({ token });
    else if (id) void runLookup({ id, exp, sig });
    else if (q) void runLookup({ q });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (!record) {
    return (
      <KyrgyzstanLanding
        loading={loading}
        errorMessage={errorMessage}
        onSearch={(kw) => void runLookup({ q: kw })}
      />
    );
  }

  const qrTargetUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/qr/printStatusQr2?id=${encodeURIComponent(
          record._id
        )}`
      : "";

  return (
    <KyrgyzstanPermitPdf
      record={record}
      qrTargetUrl={qrTargetUrl}
      onBack={() => {
        setRecord(null);
        setErrorMessage("");
      }}
    />
  );
}

export function KyrgyzstanVerify(props: { categorySlug?: string }) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
      }
    >
      <KyrgyzstanVerifyInner {...props} />
    </Suspense>
  );
}
