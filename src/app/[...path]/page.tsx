import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { KyrgyzstanMcVerifyCard } from "@/components/kyrgyzstan/KyrgyzstanMcVerifyCard";
import { KyrgyzstanPermitPdf } from "@/components/kyrgyzstan/KyrgyzstanPermitPdf";
import { KyrgyzstanSsVerifyCard } from "@/components/kyrgyzstan/KyrgyzstanSsVerifyCard";
import { BmetVerify } from "@/components/verify/BmetVerify";
import { resolveDomainByHost } from "@/lib/domains-db";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import {
  buildSignedQrUrls,
  EGOV_KYRGYZSTAN_PDF_SCOPE,
  MC_VERIFY_SCOPE,
  SS_VERIFY_SCOPE,
} from "@/lib/kyrgyzstan/public-qr";
import { renderVerifyForDomain } from "@/lib/render-verify";

export const dynamic = "force-dynamic";

type Params = Promise<{ path: string[] }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = sp[key];
  return Array.isArray(val) ? val[0] || "" : val || "";
}

function getNormalizedSubpath(segments: string[]): string {
  return segments.map((s) => s.toLowerCase()).join("/");
}

function KgQrError({ title, message }: { title: string; message: string }) {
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
          {title}
        </h1>
        <p style={{ margin: 0, color: "#475569", fontSize: 14 }}>{message}</p>
      </div>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { path = [] } = await params;
  const sub = getNormalizedSubpath(path);
  if (
    sub === "qr/printstatusqr2.php" ||
    sub === "qr/printstatusqr2" ||
    sub.startsWith("qr/printstatusqr2/") ||
    sub.startsWith("qr/printstatusqr2.php/")
  ) {
    return {
      title: "Uniform Permit | Ministry of Foreign Affairs of the Kyrgyz Republic",
    };
  }
  if (sub === "qr/mc-verify.php" || sub === "qr/mc-verify") {
    return { title: "VDR Verification | Jabatan Premier Sarawak" };
  }
  if (sub === "qr/ss-verify.php" || sub === "qr/ss-verify") {
    return {
      title: "Pre-Permit Verification | Ministry of Labour and Social Security",
    };
  }
  if (
    sub === "ec-card/verify" ||
    sub === "ec-card/verify.php" ||
    sub.startsWith("ec-card/verify/")
  ) {
    return {
      title: "BMET Emigration Clearance Verification",
    };
  }

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const matched = await resolveDomainByHost(host);
  if (matched) return { title: matched.title };
  return { title: "Not Found" };
}

/**
 * Catch-all route so any custom `verifyPath` chosen by the Developer
 * inside `visaguro-next` (e.g. /check-status, /index.php, /vevo)
 * as well as legacy Kyrgyzstan `.php` QR routes automatically work
 * on custom domains and localhost.
 */
export default async function CustomVerifyPathPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { path = [] } = await params;
  const sp = await searchParams;
  const sub = getNormalizedSubpath(path);
  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const origin = host ? `${proto}://${host}` : "";

  if (
    sub === "qr/printstatusqr2.php" ||
    sub === "qr/printstatusqr2" ||
    (path.length === 3 &&
      (sub.startsWith("qr/printstatusqr2/") ||
        sub.startsWith("qr/printstatusqr2.php/")))
  ) {
    const pathToken = path.length === 3 ? path[2] : "";
    const res = await resolvePublicQrRecord({
      id: pick(sp, "id"),
      exp: pick(sp, "exp"),
      sig: pick(sp, "sig"),
      token: pathToken || pick(sp, "token"),
      q: pick(sp, "q") || pick(sp, "passport"),
      scope: EGOV_KYRGYZSTAN_PDF_SCOPE,
      categorySlug: "kyrgyzstan",
    });

    if (!res.record) {
      return (
        <KgQrError
          title={
            res.status === 403 ? "Invalid or Expired QR Link" : "Record Not Found"
          }
          message={
            res.message || "Unable to verify this Kyrgyzstan Uniform Permit."
          }
        />
      );
    }

    const qrTargetUrl = pathToken
      ? `${origin}/${path.map((p) => encodeURIComponent(p)).join("/")}`
      : origin
        ? (() => {
            const urls = buildSignedQrUrls(
              origin,
              "/qr/printStatusQr2",
              res.record._id,
              EGOV_KYRGYZSTAN_PDF_SCOPE
            );
            return urls.signed ? urls.cleanUrl : urls.queryUrl;
          })()
        : "";

    return <KyrgyzstanPermitPdf record={res.record} qrTargetUrl={qrTargetUrl} />;
  }

  if (sub === "qr/mc-verify.php" || sub === "qr/mc-verify") {
    const res = await resolvePublicQrRecord({
      id: pick(sp, "id"),
      exp: pick(sp, "exp"),
      sig: pick(sp, "sig"),
      token: pick(sp, "token"),
      q: pick(sp, "q") || pick(sp, "ref"),
      scope: MC_VERIFY_SCOPE,
      categorySlug: "malaysia-colling",
    });
    return (
      <KyrgyzstanMcVerifyCard
        record={res.record}
        errorMsg={res.record ? undefined : res.message}
      />
    );
  }

  if (sub === "qr/ss-verify.php" || sub === "qr/ss-verify") {
    const res = await resolvePublicQrRecord({
      id: pick(sp, "id"),
      exp: pick(sp, "exp"),
      sig: pick(sp, "sig"),
      token: pick(sp, "token"),
      q: pick(sp, "q") || pick(sp, "passport"),
      scope: SS_VERIFY_SCOPE,
      categorySlug: "social-security",
    });
    return (
      <KyrgyzstanSsVerifyCard
        record={res.record}
        errorMsg={res.record ? undefined : res.message}
      />
    );
  }

  if (
    sub === "ec-card/verify" ||
    sub === "ec-card/verify.php" ||
    sub.startsWith("ec-card/verify/")
  ) {
    const initialClearanceId =
      path.length >= 3 && path[0].toLowerCase() === "ec-card"
        ? decodeURIComponent(path[2])
        : "";
    return <BmetVerify initialClearanceId={initialClearanceId} />;
  }

  const matched = await resolveDomainByHost(host);
  if (!matched) {
    notFound();
  }
  return renderVerifyForDomain(matched);
}
