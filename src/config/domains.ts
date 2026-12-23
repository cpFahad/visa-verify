/**
 * ============================================================
 * SINGLE FILE TO MANAGE ALL VERIFY DOMAINS
 * ------------------------------------------------------------
 * Just change the `domain` value here and push/redeploy to Vercel.
 * Do NOT include "https://", "http://", "www.", or trailing "/".
 * ============================================================
 */

export type VerifyServiceKey =
  | "albania"
  | "andorra"
  | "armenia"
  | "australia"
  | "australia-immi"
  | "australiarts"
  | "belarus-work-permit"
  | "bmet-card"
  | "bydo-certificate"
  | "certificate"
  | "cyprus-permit"
  | "cyprus-residence"
  | "denmark-permit"
  | "dubai"
  | "edbmauritius"
  | "fiji-visa"
  | "fiji-immi"
  | "fiji-immi2"
  | "italy"
  | "jordan"
  | "kyrgyzstan"
  | "kuwait"
  | "macedonia"
  | "malaysia"
  | "malaysia-colling"
  | "maldives"
  | "ministry-work-verify"
  | "moldova"
  | "moldova-probasi"
  | "montenegro"
  | "morocco"
  | "newzealand"
  | "norway"
  | "portugal"
  | "romania"
  | "serbia-evisa"
  | "social-security"
  | "thai-evisa"
  | "transguard"
  | "us-bangla";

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
  {
    key: "australia-immi",
    domain: "australia-immi.example.com",
    categorySlug: "australia-2",
    title: "Australia Immi Work Permit",
    route: "/verify/australia-immi",
  },
  {
    key: "australiarts",
    domain: "australiarts.example.com",
    categorySlug: "australia-3",
    title: "Australia Job Letter (RTS)",
    route: "/verify/australiarts",
  },
  {
    key: "belarus-work-permit",
    domain: "belarus-verify.example.com",
    categorySlug: "belarus-work-permit",
    title: "Belarus Work Permit Verify",
    route: "/verify/belarus-work-permit",
  },
  {
    key: "bmet-card",
    domain: "bmet-verify.example.com",
    categorySlug: "bmet-card",
    title: "BMET Emigration Clearance",
    route: "/verify/bmet-card",
  },
  {
    key: "bydo-certificate",
    domain: "bydo-verify.example.com",
    categorySlug: "bydo-certificate",
    title: "BYDO Certificate Verification",
    route: "/verify/bydo-certificate",
  },
  {
    key: "certificate",
    domain: "certificate-verify.example.com",
    categorySlug: "accreditation-certificate",
    title: "PACC Certificate Verification",
    route: "/verify/certificate",
  },
  {
    key: "cyprus-permit",
    domain: "cyprus-permit.example.com",
    categorySlug: "cyprus-permit",
    title: "Cyprus Permit Verification",
    route: "/verify/cyprus-permit",
  },
  {
    key: "cyprus-residence",
    domain: "cyprus-residence.example.com",
    categorySlug: "cyprus-residence",
    title: "Civil Residence in Cyprus",
    route: "/verify/cyprus-residence",
  },
  {
    key: "denmark-permit",
    domain: "denmark-verify.example.com",
    categorySlug: "denmark-permit",
    title: "Denmark Work Permit (VFS)",
    route: "/verify/denmark-permit",
  },
  {
    key: "dubai",
    domain: "dubai-verify.example.com",
    categorySlug: "dubai",
    title: "Dubai / UAE Visa Verification",
    route: "/verify/dubai",
  },
  {
    key: "edbmauritius",
    domain: "edbmauritius.example.com",
    categorySlug: "mauritius-work-permit",
    title: "Mauritius Business Licensing (EDB)",
    route: "/verify/edbmauritius",
  },
  {
    key: "fiji-visa",
    domain: "fiji-verify.example.com",
    categorySlug: "fiji-visa",
    title: "Fiji Work Permit Verification",
    route: "/verify/fiji-visa",
  },
  {
    key: "fiji-immi",
    domain: "fiji-immi.example.com",
    categorySlug: "republicoffiji",
    title: "Republic Fiji Work Permit",
    route: "/verify/fiji-immi",
  },
  {
    key: "fiji-immi2",
    domain: "fiji-immi2.example.com",
    categorySlug: "fiji-v2",
    title: "Fiji Permit Validation V2",
    route: "/verify/fiji-immi2",
  },
  {
    key: "italy",
    domain: "italy-verify.example.com",
    categorySlug: "italy",
    title: "Republic of Italy Visa Verify",
    route: "/verify/italy",
  },
  {
    key: "jordan",
    domain: "jordan-verify.example.com",
    categorySlug: "jordan-evisa",
    title: "Jordan e-Visa Verification",
    route: "/verify/jordan",
  },
  {
    key: "kyrgyzstan",
    domain: "kyrgyzstan-verify.example.com",
    categorySlug: "kyrgyzstan",
    title: "Kyrgyzstan Uniform Permit",
    route: "/verify/kyrgyzstan",
  },
  {
    key: "kuwait",
    domain: "kuwait-verify.example.com",
    categorySlug: "kuwait-evisa",
    title: "Kuwait e-Visa Verification",
    route: "/verify/kuwait",
  },
  {
    key: "macedonia",
    domain: "macedonia-verify.example.com",
    categorySlug: "macedonia",
    title: "North Macedonia Visa Verify",
    route: "/verify/macedonia",
  },
  {
    key: "malaysia",
    domain: "malaysia-verify.example.com",
    categorySlug: "malaysia",
    title: "Malaysia eVISA Verification",
    route: "/verify/malaysia",
  },
  {
    key: "malaysia-colling",
    domain: "malaysia-colling.example.com",
    categorySlug: "malaysia-colling",
    title: "Malaysia-Colling VDR Verification",
    route: "/verify/malaysia-colling",
  },
  {
    key: "maldives",
    domain: "maldives-verify.example.com",
    categorySlug: "maldives",
    title: "Maldives Work Permit Verify",
    route: "/verify/maldives",
  },
  {
    key: "ministry-work-verify",
    domain: "ministry-work.example.com",
    categorySlug: "ministry-work-visa",
    title: "IGM Moldova Decision Verify",
    route: "/verify/ministry-work-verify",
  },
  {
    key: "moldova",
    domain: "moldova-verify.example.com",
    categorySlug: "moldova",
    title: "Republic of Moldova Visa Verify",
    route: "/verify/moldova",
  },
  {
    key: "moldova-probasi",
    domain: "moldova-probasi.example.com",
    categorySlug: "invitation-moldova",
    title: "eVisa Moldova Check Portal",
    route: "/verify/moldova-probasi",
  },
  {
    key: "montenegro",
    domain: "montenegro-verify.example.com",
    categorySlug: "montenegro",
    title: "Montenegro eVisa Verification",
    route: "/verify/montenegro",
  },
  {
    key: "morocco",
    domain: "morocco-verify.example.com",
    categorySlug: "morocco",
    title: "Morocco eVisa Verification",
    route: "/verify/morocco",
  },
  {
    key: "newzealand",
    domain: "newzealand-verify.example.com",
    categorySlug: "newzealand",
    title: "New Zealand Immigration Verify",
    route: "/verify/newzealand",
  },
  {
    key: "norway",
    domain: "norway-verify.example.com",
    categorySlug: "norway",
    title: "Kingdom of Norway Visa Verify",
    route: "/verify/norway",
  },
  {
    key: "portugal",
    domain: "portugal-verify.example.com",
    categorySlug: "portugal",
    title: "Republic of Portugal Visa Verify",
    route: "/verify/portugal",
  },
  {
    key: "romania",
    domain: "romania-verify.example.com",
    categorySlug: "romania",
    title: "Romania Visa Sticker Check",
    route: "/verify/romania",
  },
  {
    key: "serbia-evisa",
    domain: "serbia-evisa.example.com",
    categorySlug: "serbia-evisa",
    title: "Serbia eVisa Verification",
    route: "/verify/serbia-evisa",
  },
  {
    key: "social-security",
    domain: "social-security.example.com",
    categorySlug: "social-security",
    title: "Social Security Pre-Permit",
    route: "/verify/social-security",
  },
  {
    key: "thai-evisa",
    domain: "thai-evisa.example.com",
    categorySlug: "thai-evisa",
    title: "Thailand e-Visa Verification",
    route: "/verify/thai-evisa",
  },
  {
    key: "transguard",
    domain: "transguard-verify.example.com",
    categorySlug: "transguard",
    title: "Transguard Offer Letter Verify",
    route: "/verify/transguard",
  },
  {
    key: "us-bangla",
    domain: "us-bangla-verify.example.com",
    categorySlug: "us-bangla",
    title: "US-Bangla Ticket Verification",
    route: "/verify/us-bangla",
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
