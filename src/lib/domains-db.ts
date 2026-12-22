import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getServiceByHost, normalizeHost } from "@/config/domains";

export type VerifyTemplateKey =
  | "auto"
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
  | "maldives"
  | "ministry-work-verify"
  | "moldova"
  | "moldova-probasi"
  | "montenegro"
  | "morocco"
  | "norway"
  | "portugal"
  | "romania"
  | "serbia-evisa"
  | "social-security"
  | "thai-evisa"
  | "transguard"
  | "us-bangla"
  | "generic";

export interface ResolvedDomain {
  domain: string;
  categorySlug: string;
  verifyTemplate: VerifyTemplateKey;
  verifyPath: string;
  title: string;
  source: "db" | "static";
}

interface CacheEntry {
  value: ResolvedDomain | null;
  expiresAt: number;
}

const CACHE_TTL_MS = 5_000; // 5s cache: fast + nearly instant updates from Developer panel
const hostCache = new Map<string, CacheEntry>();

const VALID_TEMPLATES = new Set<VerifyTemplateKey>([
  "auto",
  "albania",
  "andorra",
  "armenia",
  "australia",
  "australia-immi",
  "australiarts",
  "belarus-work-permit",
  "bmet-card",
  "bydo-certificate",
  "certificate",
  "cyprus-permit",
  "cyprus-residence",
  "denmark-permit",
  "dubai",
  "edbmauritius",
  "fiji-visa",
  "fiji-immi",
  "fiji-immi2",
  "italy",
  "jordan",
  "kyrgyzstan",
  "kuwait",
  "macedonia",
  "malaysia",
  "maldives",
  "ministry-work-verify",
  "moldova",
  "moldova-probasi",
  "montenegro",
  "morocco",
  "norway",
  "portugal",
  "romania",
  "serbia-evisa",
  "social-security",
  "thai-evisa",
  "transguard",
  "us-bangla",
  "generic",
]);

export async function resolveDomainByHost(
  rawHost: string | null | undefined
): Promise<ResolvedDomain | null> {
  const host = normalizeHost(rawHost);
  if (!host) return null;

  const now = Date.now();
  const hit = hostCache.get(host);
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  let resolved: ResolvedDomain | null = null;

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const col = mongoose.connection.db!.collection("verifydomains");
      const doc = await col.findOne<{
        domain: string;
        categorySlug: string;
        verifyTemplate?: string;
        verifyPath?: string;
        title?: string;
        isActive?: boolean;
      }>({ domain: host, isActive: { $ne: false } });

      if (doc && doc.categorySlug) {
        const tpl = VALID_TEMPLATES.has(doc.verifyTemplate as VerifyTemplateKey)
          ? (doc.verifyTemplate as VerifyTemplateKey)
          : "auto";
        resolved = {
          domain: doc.domain,
          categorySlug: doc.categorySlug,
          verifyTemplate: tpl,
          verifyPath: (doc.verifyPath || "").trim(),
          title:
            doc.title?.trim() || `${doc.categorySlug.toUpperCase()} Verification`,
          source: "db",
        };
      }
    } catch (err) {
      console.error("[resolveDomainByHost]", err);
    }
  }

  if (!resolved) {
    const staticMatch = getServiceByHost(host);
    if (staticMatch) {
      resolved = {
        domain: staticMatch.domain,
        categorySlug: staticMatch.categorySlug,
        verifyTemplate: "auto",
        verifyPath: "",
        title: staticMatch.title,
        source: "static",
      };
    }
  }

  hostCache.set(host, { value: resolved, expiresAt: now + CACHE_TTL_MS });
  return resolved;
}

export async function listActiveDomains(): Promise<ResolvedDomain[]> {
  if (!process.env.MONGODB_URI) return [];
  try {
    await connectDB();
    const col = mongoose.connection.db!.collection("verifydomains");
    const docs = await col
      .find<{
        domain: string;
        categorySlug: string;
        verifyTemplate?: string;
        verifyPath?: string;
        title?: string;
      }>({
        isActive: { $ne: false },
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    return docs.map((d) => ({
      domain: d.domain,
      categorySlug: d.categorySlug,
      verifyTemplate: VALID_TEMPLATES.has(d.verifyTemplate as VerifyTemplateKey)
        ? (d.verifyTemplate as VerifyTemplateKey)
        : "auto",
      verifyPath: (d.verifyPath || "").trim(),
      title: d.title?.trim() || `${d.categorySlug.toUpperCase()} Verification`,
      source: "db",
    }));
  } catch {
    return [];
  }
}
