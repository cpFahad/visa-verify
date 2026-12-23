import type { Metadata } from "next";
import { headers } from "next/headers";
import { KyrgyzstanPermitPdf } from "@/components/kyrgyzstan/KyrgyzstanPermitPdf";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import {
  buildSignedQrUrls,
  EGOV_KYRGYZSTAN_PDF_SCOPE,
} from "@/lib/kyrgyzstan/public-qr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uniform Permit | Ministry of Foreign Affairs of the Kyrgyz Republic",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = sp[key];
  return Array.isArray(val) ? val[0] || "" : val || "";
}

export default async function KgPrintStatusQr2Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const res = await resolvePublicQrRecord({
    id: pick(sp, "id"),
    exp: pick(sp, "exp"),
    sig: pick(sp, "sig"),
    token: pick(sp, "token"),
    q: pick(sp, "q") || pick(sp, "passport"),
    scope: EGOV_KYRGYZSTAN_PDF_SCOPE,
    categorySlug: "kyrgyzstan",
  });

  if (!res.record) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#eceff4",
          padding: 20,
          fontFamily: '"Segoe UI", Arial, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: 480,
            width: "100%",
            background: "#fff",
            borderRadius: 10,
            padding: "32px 24px",
            boxShadow: "0 6px 24px rgba(0,0,0,.08)",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 18, margin: "0 0 8px", color: "#b91c1c" }}>
            {res.status === 403 ? "Invalid or Expired QR Link" : "Record Not Found"}
          </h1>
          <p style={{ margin: 0, color: "#475569", fontSize: 14 }}>
            {res.message || "Unable to verify this Kyrgyzstan Uniform Permit."}
          </p>
        </div>
      </main>
    );
  }

  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const origin = host ? `${proto}://${host}` : "";
  const urls = origin
    ? buildSignedQrUrls(
        origin,
        "/qr/printStatusQr2",
        res.record._id,
        EGOV_KYRGYZSTAN_PDF_SCOPE
      )
    : null;
  const qrTargetUrl = urls ? (urls.signed ? urls.cleanUrl : urls.queryUrl) : "";

  return <KyrgyzstanPermitPdf record={res.record} qrTargetUrl={qrTargetUrl} />;
}
