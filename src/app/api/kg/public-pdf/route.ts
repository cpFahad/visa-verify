import { NextRequest, NextResponse } from "next/server";
import { getKgExtra, getKgPhotoUrl } from "@/lib/kyrgyzstan/format";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import {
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

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Cache-Control": "no-store, max-age=0",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawScope = (sp.get("scope") || "").trim();
  const scope = ALLOWED_SCOPES.has(rawScope)
    ? rawScope
    : EGOV_KYRGYZSTAN_PDF_SCOPE;

  const rawCategory = (sp.get("category") || "").trim();
  const categorySlug =
    rawCategory ||
    (scope === MC_VERIFY_SCOPE
      ? "malaysia-colling"
      : scope === SS_VERIFY_SCOPE
        ? "social-security"
        : "kyrgyzstan");

  const result = await resolvePublicQrRecord({
    id: sp.get("id") || "",
    exp: sp.get("exp") || "",
    sig: sp.get("sig") || "",
    token: sp.get("token") || "",
    q: sp.get("q") || sp.get("passport") || "",
    scope,
    categorySlug,
  });

  if (!result.record) {
    return NextResponse.json(
      { ok: false, message: result.message || "Request failed" },
      { status: result.status, headers: corsHeaders() }
    );
  }

  const record = result.record;
  const imageUrl = getKgPhotoUrl(record.applicantImage) || null;
  const publicPdf = {
    id: record._id,
    referenceNumber: record.refNumber || "",
    fullName: record.fullName || "",
    birthday: record.birthday || getKgExtra(record, "birthday", "dob", "date_of_birth"),
    nationality: record.nationality || "",
    travelDocNo:
      getKgExtra(record, "travel_doc_no", "travelDocNo") ||
      record.passportNumber ||
      "",
    visaType: record.visaType || "",
    issueDate: record.issueDate || "",
    expireDate: record.expireDate || "",
    placeOfIssue: getKgExtra(record, "place_of_issue", "invitationParty"),
    applicantImageUrl: imageUrl,
  };

  return NextResponse.json(
    {
      ok: true,
      ...publicPdf,
      publicPdf,
      record,
    },
    { status: 200, headers: corsHeaders() }
  );
}
