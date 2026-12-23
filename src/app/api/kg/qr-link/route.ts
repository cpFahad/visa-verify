import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { findKgRecordById } from "@/lib/kyrgyzstan/public-data";
import {
  buildSignedQrUrls,
  EGOV_KYRGYZSTAN_PDF_SCOPE,
  MC_VERIFY_SCOPE,
  SS_VERIFY_SCOPE,
} from "@/lib/kyrgyzstan/public-qr";

export const dynamic = "force-dynamic";

const ALLOWED_SCOPES = new Set([
  EGOV_KYRGYZSTAN_PDF_SCOPE,
  MC_VERIFY_SCOPE,
  SS_VERIFY_SCOPE,
]);

const DEFAULT_PATH_BY_SCOPE: Record<string, string> = {
  [EGOV_KYRGYZSTAN_PDF_SCOPE]: "/qr/printStatusQr2",
  [MC_VERIFY_SCOPE]: "/qr/mc-verify",
  [SS_VERIFY_SCOPE]: "/qr/ss-verify",
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Cache-Control": "no-store, max-age=0",
  };
}

function sanitizePath(input: string, fallback: string): string {
  const clean = input.trim();
  if (!clean) return fallback;
  const normalized = clean.startsWith("/") ? clean : `/${clean}`;
  if (normalized.includes("..") || normalized.startsWith("//")) return fallback;
  return normalized.replace(/\/+$/, "") || fallback;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const id = (sp.get("id") || "").trim();

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { ok: false, message: "Valid record id is required." },
      { status: 400, headers: corsHeaders() }
    );
  }

  const rawScope = (sp.get("scope") || "").trim();
  const scope = ALLOWED_SCOPES.has(rawScope)
    ? rawScope
    : EGOV_KYRGYZSTAN_PDF_SCOPE;

  const exists = await findKgRecordById(id);
  if (!exists) {
    return NextResponse.json(
      { ok: false, message: "Record not found." },
      { status: 404, headers: corsHeaders() }
    );
  }

  const path = sanitizePath(
    sp.get("path") || "",
    DEFAULT_PATH_BY_SCOPE[scope] || "/qr/printStatusQr2"
  );

  const ttlRaw = Number(sp.get("ttl") || "");
  const ttlSeconds =
    Number.isFinite(ttlRaw) && ttlRaw > 0
      ? Math.min(Math.max(Math.floor(ttlRaw), 60), 60 * 60 * 24 * 365 * 10)
      : undefined;

  const proto = req.headers.get("x-forwarded-proto") || "https";
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host;
  const origin = `${proto}://${host}`;

  const urls = buildSignedQrUrls(origin, path, id, scope, ttlSeconds);
  const qrTarget = urls.signed ? urls.cleanUrl : urls.queryUrl;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=${encodeURIComponent(
    qrTarget
  )}`;

  return NextResponse.json(
    {
      ok: true,
      id,
      scope,
      path,
      ...urls,
      qrImageUrl,
    },
    { status: 200, headers: corsHeaders() }
  );
}
