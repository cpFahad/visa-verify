import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import type { KgPublicRecord } from "./format";
import {
  EGOV_KYRGYZSTAN_PDF_SCOPE,
  parseQrToken,
  verifyQrSignature,
} from "./public-qr";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeRecord(doc: Record<string, unknown>): KgPublicRecord {
  return {
    _id: String(doc._id || ""),
    categorySlug: typeof doc.categorySlug === "string" ? doc.categorySlug : "",
    visaNumber: typeof doc.visaNumber === "string" ? doc.visaNumber : "",
    refNumber: typeof doc.refNumber === "string" ? doc.refNumber : "",
    fullName: typeof doc.fullName === "string" ? doc.fullName : "",
    birthday: typeof doc.birthday === "string" ? doc.birthday : "",
    gender: typeof doc.gender === "string" ? doc.gender : "",
    passportNumber:
      typeof doc.passportNumber === "string" ? doc.passportNumber : "",
    nationality: typeof doc.nationality === "string" ? doc.nationality : "",
    visaType: typeof doc.visaType === "string" ? doc.visaType : "",
    issueDate: typeof doc.issueDate === "string" ? doc.issueDate : "",
    expireDate: typeof doc.expireDate === "string" ? doc.expireDate : "",
    status: typeof doc.status === "string" ? doc.status : "",
    applicantImage: doc.applicantImage as KgPublicRecord["applicantImage"],
    extraData:
      doc.extraData && typeof doc.extraData === "object"
        ? (doc.extraData as Record<string, unknown>)
        : {},
    createdAt: doc.createdAt ? String(doc.createdAt) : undefined,
  };
}

export async function findKgRecordById(
  id: string,
  categorySlug?: string
): Promise<KgPublicRecord | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const col = mongoose.connection.db!.collection("visarecords");
  const filter: Record<string, unknown> = {
    _id: new mongoose.Types.ObjectId(id),
  };
  if (categorySlug) filter.categorySlug = categorySlug;
  const doc = await col.findOne(filter);
  return doc ? serializeRecord(doc as Record<string, unknown>) : null;
}

export async function findKgRecordByQuery(
  keyword: string,
  categorySlug: string = "kyrgyzstan"
): Promise<KgPublicRecord | null> {
  const clean = keyword.trim();
  if (!clean) return null;
  await connectDB();
  const col = mongoose.connection.db!.collection("visarecords");
  const rx = new RegExp(`^${escapeRegExp(clean)}$`, "i");
  const doc = await col.findOne({
    categorySlug,
    $or: [
      { passportNumber: rx },
      { refNumber: rx },
      { visaNumber: rx },
      { "extraData.travel_doc_no": rx },
      { "extraData.travelDocNo": rx },
    ],
  });
  return doc ? serializeRecord(doc as Record<string, unknown>) : null;
}

export async function resolvePublicQrRecord(options: {
  id?: string;
  exp?: string;
  sig?: string;
  token?: string;
  q?: string;
  scope?: string;
  categorySlug?: string;
}): Promise<{
  status: number;
  message: string;
  record: KgPublicRecord | null;
}> {
  const scope = options.scope || EGOV_KYRGYZSTAN_PDF_SCOPE;
  const token = (options.token || "").trim();
  let id = (options.id || "").trim();
  const expRaw = (options.exp || "").trim();
  const sig = (options.sig || "").trim();
  const q = (options.q || "").trim();

  if (token) {
    const parsed = parseQrToken(token, scope);
    if (!parsed) {
      return {
        status: 403,
        message: "Invalid or expired QR link.",
        record: null,
      };
    }
    id = parsed.id;
  } else if (expRaw || sig) {
    const check = verifyQrSignature(id, Number(expRaw), sig, scope);
    if (!check.ok) {
      return {
        status: 403,
        message: check.reason || "Invalid or expired QR link.",
        record: null,
      };
    }
  }

  try {
    if (id) {
      const rec = await findKgRecordById(id, options.categorySlug);
      if (!rec) {
        return { status: 404, message: "Record not found.", record: null };
      }
      return { status: 200, message: "", record: rec };
    }
    if (q) {
      const rec = await findKgRecordByQuery(
        q,
        options.categorySlug || "kyrgyzstan"
      );
      if (!rec) {
        return { status: 404, message: "Record not found.", record: null };
      }
      return { status: 200, message: "", record: rec };
    }
    return {
      status: 400,
      message: "Missing verification ID or token.",
      record: null,
    };
  } catch (err) {
    console.error("[kyrgyzstan/public-data]", err);
    return {
      status: 500,
      message: "Database error. Please try again later.",
      record: null,
    };
  }
}
