import crypto from "node:crypto";

export const EGOV_KYRGYZSTAN_PDF_SCOPE = "kyrgyzstan-pdf";
export const MC_VERIFY_SCOPE = "malaysia-colling";
export const SS_VERIFY_SCOPE = "social-security";

const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 365; // 1 year

function getQrSecret(): string {
  return (
    process.env.KG_QR_SECRET ||
    process.env.JWT_SECRET ||
    ""
  ).trim();
}

export function isQrSigningConfigured(): boolean {
  return getQrSecret().length >= 8;
}

export function signQrPayload(
  id: string,
  exp: number,
  scope: string = EGOV_KYRGYZSTAN_PDF_SCOPE
): string {
  const secret = getQrSecret();
  if (!secret) return "";
  const payload = `${id}|${exp}|${scope}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifyQrSignature(
  id: string,
  exp: number,
  sig: string,
  scope: string = EGOV_KYRGYZSTAN_PDF_SCOPE
): { ok: boolean; reason?: string } {
  const cleanId = id.trim();
  const cleanSig = sig.trim().toLowerCase();
  if (!cleanId || !Number.isFinite(exp) || exp <= 0 || !cleanSig) {
    return { ok: false, reason: "Invalid QR link parameters." };
  }
  if (exp < Math.floor(Date.now() / 1000)) {
    return { ok: false, reason: "Expired QR link." };
  }
  const secret = getQrSecret();
  if (!secret) {
    return { ok: false, reason: "QR signing secret is not configured." };
  }
  const expected = signQrPayload(cleanId, exp, scope).toLowerCase();
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(cleanSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "Invalid QR signature." };
  }
  return { ok: true };
}

/** Encode a clean URL-safe token: base64url(id.exp.sig16) */
export function createQrToken(
  id: string,
  exp: number,
  sig: string
): string {
  const shortSig = sig.slice(0, 16).toLowerCase();
  return Buffer.from(`${id}.${exp}.${shortSig}`, "utf8").toString("base64url");
}

/** Parse and validate a clean token created by createQrToken */
export function parseQrToken(
  token: string,
  scope: string = EGOV_KYRGYZSTAN_PDF_SCOPE
): { id: string; exp: number; sig: string } | null {
  const clean = token.trim();
  if (!clean) return null;

  let decoded = "";
  try {
    decoded = Buffer.from(clean, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const parts = decoded.split(".");
  if (parts.length !== 3) return null;
  const [id, expStr, sigShort] = parts;
  const exp = Number(expStr);
  if (!id || !Number.isFinite(exp) || exp <= 0 || !sigShort) return null;
  if (exp < Math.floor(Date.now() / 1000)) return null;

  const secret = getQrSecret();
  if (!secret) return null;

  const fullSig = signQrPayload(id, exp, scope);
  const expectedShort = fullSig.slice(0, 16).toLowerCase();
  const a = Buffer.from(expectedShort, "utf8");
  const b = Buffer.from(sigShort.toLowerCase(), "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  return { id, exp, sig: fullSig };
}

export function buildSignedQrUrls(
  origin: string,
  path: string,
  id: string,
  scope: string = EGOV_KYRGYZSTAN_PDF_SCOPE,
  ttlSeconds: number = Number(process.env.KG_QR_TTL_SECONDS || DEFAULT_TTL_SECONDS)
): {
  queryUrl: string;
  cleanUrl: string;
  token: string;
  exp: number;
  sig: string;
  signed: boolean;
} {
  const base = origin.replace(/\/+$/, "");
  const cleanPath = `/${path.replace(/^\/+/, "")}`;
  const exp = Math.floor(Date.now() / 1000) + Math.max(60, ttlSeconds || DEFAULT_TTL_SECONDS);
  const sig = signQrPayload(id, exp, scope);

  if (!sig) {
    const unsignedUrl = `${base}${cleanPath}?id=${encodeURIComponent(id)}`;
    return {
      queryUrl: unsignedUrl,
      cleanUrl: unsignedUrl,
      token: "",
      exp: 0,
      sig: "",
      signed: false,
    };
  }

  const token = createQrToken(id, exp, sig);
  return {
    queryUrl: `${base}${cleanPath}?id=${encodeURIComponent(id)}&exp=${exp}&sig=${encodeURIComponent(sig)}`,
    cleanUrl: `${base}${cleanPath}/${encodeURIComponent(token)}`,
    token,
    exp,
    sig,
    signed: true,
  };
}
