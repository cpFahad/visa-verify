/**
 * ============================================================
 * SINGLE FILE TO MANAGE ALL VERIFY DOMAINS
 * ------------------------------------------------------------
 * Just change the `domain` value here and push/redeploy to Vercel.
 * Do NOT include "https://", "http://", "www.", or trailing "/".
 * ============================================================
 */

export type VerifyServiceKey = "albania" | "andorra" | "armenia" | "australia";

export interface DomainServiceConfig {
  key: VerifyServiceKey;
  /** Exact domain name connected in Vercel (no protocol, no www.) */
  domain: string;
  /** Category slug stored in MongoDB (matches visaguro-next) */
  categorySlug: string;
  /** Page title shown in browser tab */
  title: string;
  /** Internal route path inside this Next.js app */
  route: string;
}

export const DOMAIN_SERVICES: DomainServiceConfig[] = [
  {
    key: "albania",
    domain: "albania-verify.example.com",
    categorySlug: "albania",
    title: "Albania e-Visa Verification",
    route: "/verify/albania",
  },
  {
    key: "andorra",
    domain: "andorra-verify.example.com",
    categorySlug: "andorra",
    title: "Andorra e-Visa Verification",
    route: "/verify/andorra",
  },
  {
    key: "armenia",
    domain: "armenia-verify.example.com",
    categorySlug: "armenia",
    title: "Armenia e-Visa Verification",
    route: "/verify/armenia",
  },
  {
    key: "australia",
    domain: "australia-verify.example.com",
    categorySlug: "australia",
    title: "Australia Visa Verification",
    route: "/verify/australia",
  },
];

/** Remove protocol, www., port, and whitespace so matching always works */
export function normalizeHost(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  return rawHost
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

/** Find matching service config for an incoming request Host header */
export function getServiceByHost(
  rawHost: string | null | undefined
): DomainServiceConfig | undefined {
  const host = normalizeHost(rawHost);
  if (!host) return undefined;
  return DOMAIN_SERVICES.find((s) => normalizeHost(s.domain) === host);
}

/** Find service config by its key */
export function getServiceByKey(
  key: VerifyServiceKey
): DomainServiceConfig | undefined {
  return DOMAIN_SERVICES.find((s) => s.key === key);
}
