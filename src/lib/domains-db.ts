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
  | "us-bangla"
  | "generic";

export interface ResolvedDomain {
  domain: string;
  environment?: "vercel" | "local";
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
  "malaysia-colling",
  "maldives",
  "ministry-work-verify",
  "moldova",
  "moldova-probasi",
  "montenegro",
  "morocco",
  "newzealand",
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

function normalizeHostWithPort(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  return rawHost
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

export async function resolveDomainByHost(
  rawHost: string | null | undefined
): Promise<ResolvedDomain | null> {
  const hostWithPort = normalizeHostWithPort(rawHost);
  const host = normalizeHost(rawHost);
  const cacheKey = hostWithPort || host;
  if (!cacheKey) return null;

  const now = Date.now();
  const hit = hostCache.get(cacheKey);
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  let resolved: ResolvedDomain | null = null;

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const col = mongoose.connection.db!.collection("verifydomains");
      const candidates =
        hostWithPort && hostWithPort !== host ? [hostWithPort, host] : [host];
      const matches = await col
        .find<{
          domain: string;
          environment?: string;
          categorySlug: string;
          verifyTemplate?: string;
          verifyPath?: string;
          title?: string;
          isActive?: boolean;
        }>({ domain: { $in: candidates }, isActive: { $ne: false } })
        .toArray();
      const doc =
        matches.find((m) => m.domain === hostWithPort) ||
        matches.find((m) => m.domain === host) ||
        null;

      if (doc && doc.categorySlug) {
        const tpl = VALID_TEMPLATES.has(doc.verifyTemplate as VerifyTemplateKey)
          ? (doc.verifyTemplate as VerifyTemplateKey)
          : "auto";
        resolved = {
          domain: doc.domain,
          environment: doc.environment === "local" ? "local" : "vercel",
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
        environment: "vercel",
        categorySlug: staticMatch.categorySlug,
        verifyTemplate: "auto",
        verifyPath: "",
        title: staticMatch.title,
        source: "static",
      };
    }
  }

  hostCache.set(cacheKey, { value: resolved, expiresAt: now + CACHE_TTL_MS });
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
        environment?: string;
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
      environment: d.environment === "local" ? "local" : "vercel",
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
