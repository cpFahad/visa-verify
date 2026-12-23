import type { Metadata } from "next";
import { headers } from "next/headers";
import { KyrgyzstanPermitPdf } from "@/components/kyrgyzstan/KyrgyzstanPermitPdf";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import { EGOV_KYRGYZSTAN_PDF_SCOPE } from "@/lib/kyrgyzstan/public-qr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uniform Permit | Ministry of Foreign Affairs of the Kyrgyz Republic",
};

export default async function KgPrintStatusQr2TokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const res = await resolvePublicQrRecord({
    token,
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
            Invalid or Expired QR Link
          </h1>
          <p style={{ margin: 0, color: "#475569", fontSize: 14 }}>
            {res.message || "Unable to verify this Kyrgyzstan Uniform Permit token."}
          </p>
        </div>
      </main>
    );
  }

  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const qrTargetUrl = host
    ? `${proto}://${host}/qr/printStatusQr2/${encodeURIComponent(token)}`
    : "";

  return <KyrgyzstanPermitPdf record={res.record} qrTargetUrl={qrTargetUrl} />;
}
