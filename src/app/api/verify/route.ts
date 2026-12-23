import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getServiceByKey, type VerifyServiceKey } from "@/config/domains";
import { resolveDomainByHost } from "@/lib/domains-db";
import { getNzSessionUser } from "@/lib/newzealand/auth";
import { getBmetSessionUser } from "@/lib/bmet/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const categoryParam = (searchParams.get("category") || "").trim();
  const serviceKey = (searchParams.get("service") || "").trim() as VerifyServiceKey;
  const passport = (
    searchParams.get("passport") ||
    searchParams.get("passport_number") ||
    ""
  ).trim();
  const visaNumber = (searchParams.get("visa") || "").trim();
  const vln = (searchParams.get("vln") || "").trim();
  const keyword = (
    searchParams.get("q") ||
    searchParams.get("keyword") ||
    searchParams.get("visa_grant_number") ||
    searchParams.get("app_id") ||
    searchParams.get("grant") ||
    ""
  ).trim();
  const dob = (searchParams.get("dob") || "").trim();
  const nationality = (searchParams.get("nationality") || "").trim();
  const id = (searchParams.get("id") || "").trim();

  // Resolve categorySlug from host mapping in MongoDB on live custom domains.
  // On local preview hosts (e.g. localhost:3001/verify/portugal), honor an
  // explicit ?category= param so visiting another /verify/<slug> route works
  // even when the local host is mapped to a different category in Domains Manager.
  const host =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const hostOnly = host.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  const isLocalHost =
    hostOnly === "localhost" ||
    hostOnly === "127.0.0.1" ||
    hostOnly === "0.0.0.0" ||
    hostOnly.endsWith(".local") ||
    hostOnly.endsWith(".localhost");
  const hostMatch = await resolveDomainByHost(host);
  const service = serviceKey ? getServiceByKey(serviceKey) : undefined;
  const preferExplicitCategory =
    Boolean(categoryParam) &&
    (isLocalHost || hostMatch?.environment === "local");
  const categorySlug = preferExplicitCategory
    ? categoryParam
    : hostMatch?.categorySlug || categoryParam || service?.categorySlug || "";

  if (!categorySlug) {
    return NextResponse.json(
      { ok: false, message: "Domain is not mapped to any visa category." },
      { status: 400 }
    );
  }

  if (categorySlug === "newzealand") {
    const nzUser = await getNzSessionUser();
    if (!nzUser) {
      return NextResponse.json(
        {
          ok: false,
          requireLogin: true,
          message: "Please log in with RealMe to check New Zealand visa records.",
        },
        { status: 401 }
      );
    }
  }

  if (categorySlug === "bmet-card") {
    const bmetUser = await getBmetSessionUser();
    if (!bmetUser) {
      return NextResponse.json(
        {
          ok: false,
          requireLogin: true,
          message: "Please sign in to Bmetseba to check BMET clearance records.",
        },
        { status: 401 }
      );
    }
  }

  if (!id && !passport && !visaNumber && !keyword && !vln) {
    return NextResponse.json(
      { ok: false, message: "Please enter a VLN, Passport, Visa Grant, or Application ID." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const col = mongoose.connection.db!.collection("visarecords");

    const filter: Record<string, unknown> = { categorySlug };

    if (id && mongoose.Types.ObjectId.isValid(id)) {
      filter._id = new mongoose.Types.ObjectId(id);
    } else {
      const andClauses: Record<string, unknown>[] = [];

      if (vln) {
        const rxVln = new RegExp(`^${escapeRegExp(vln)}$`, "i");
        andClauses.push({
          $or: [
            { "extraData.vln_number": rxVln },
            { "extraData.vlnNumber": rxVln },
            { visaNumber: rxVln },
            { refNumber: rxVln },
            { passportNumber: rxVln },
            { "extraData.application_id": rxVln },
          ],
        });
      }

      if (passport && keyword) {
        const rxPass = new RegExp(`^${escapeRegExp(passport)}$`, "i");
        const rxKey = new RegExp(`^${escapeRegExp(keyword)}$`, "i");
        andClauses.push({
          $or: [
            { passportNumber: rxPass },
            { "extraData.passport_number": rxPass },
            { "extraData.passport": rxPass },
          ],
        });
        andClauses.push({
          $or: [
            { visaNumber: rxKey },
            { refNumber: rxKey },
            { passportNumber: rxKey },
            { "extraData.visa_grant_number": rxKey },
            { "extraData.application_id": rxKey },
            { "extraData.application": rxKey },
            { "extraData.applicationId": rxKey },
            { "extraData.application_no": rxKey },
            { "extraData.id_no": rxKey },
            { "extraData.job_reference_no": rxKey },
            { "extraData.unp": rxKey },
            { "extraData.clearance_id": rxKey },
            { "extraData.bmet_id": rxKey },
            { "extraData.reg_no": rxKey },
            { "extraData.serial_no": rxKey },
            { "extraData.certificate_number": rxKey },
            { "extraData.mp_no": rxKey },
            { "extraData.ref_no": rxKey },
            { "extraData.file_no": rxKey },
            { "extraData.entry_permit_no": rxKey },
            { "extraData.uid_no": rxKey },
            { "extraData.passport_no": rxKey },
            { "extraData.passport_number": rxKey },
            { "extraData.boxNumber": rxKey },
            { "extraData.bxNumber": rxKey },
            { "extraData.wpNumber": rxKey },
            { "extraData.wp_number": rxKey },
            { "extraData.permit_number": rxKey },
            { "extraData.permit_no": rxKey },
            { "extraData.decision_number": rxKey },
            { "extraData.sticker_number": rxKey },
            { "extraData.document_number": rxKey },
            { "extraData.requester_idnp": rxKey },
            { "extraData.idnp": rxKey },
            { "extraData.identity_number": rxKey },
            { "extraData.evisa_no": rxKey },
            { "extraData.bookingRef": rxKey },
            { "extraData.pnr": rxKey },
            { "extraData.transaction_ref": rxKey },
            { "extraData.epayment_no": rxKey },
            { "extraData.reference_no": rxKey },
            { "extraData.visa_number": rxKey },
            { "extraData.travel_doc_no": rxKey },
            { "extraData.nzetaReferenceNumber": rxKey },
            { "extraData.visaApplicationReference": rxKey },
            { "extraData.clientNumber": rxKey },
            { "extraData.referenceNumber": rxKey },
            { "extraData.basicApprovalRef": rxKey },
            { "extraData.licenseVDRRef": rxKey },
            { "extraData.workers.document": rxKey },
            { "extraData.bei_number": rxKey },
            { "extraData.passport": rxKey },
          ],
        });
      } else if (keyword) {
        const rx = new RegExp(`^${escapeRegExp(keyword)}$`, "i");
        andClauses.push({
          $or: [
            { passportNumber: rx },
            { refNumber: rx },
            { visaNumber: rx },
            { "extraData.boxNumber": rx },
            { "extraData.bxNumber": rx },
            { "extraData.wpNumber": rx },
            { "extraData.wp_number": rx },
            { "extraData.permit_number": rx },
            { "extraData.permit_no": rx },
            { "extraData.decision_number": rx },
            { "extraData.sticker_number": rx },
            { "extraData.document_number": rx },
            { "extraData.requester_idnp": rx },
            { "extraData.idnp": rx },
            { "extraData.identity_number": rx },
            { "extraData.evisa_no": rx },
            { "extraData.bookingRef": rx },
            { "extraData.pnr": rx },
            { "extraData.transaction_ref": rx },
            { "extraData.epayment_no": rx },
            { "extraData.reference_no": rx },
            { "extraData.visa_number": rx },
            { "extraData.travel_doc_no": rx },
            { "extraData.nzetaReferenceNumber": rx },
            { "extraData.visaApplicationReference": rx },
            { "extraData.clientNumber": rx },
            { "extraData.referenceNumber": rx },
            { "extraData.basicApprovalRef": rx },
            { "extraData.licenseVDRRef": rx },
            { "extraData.workers.document": rx },
            { "extraData.bei_number": rx },
            { "extraData.passport": rx },
            { "extraData.passport_number": rx },
            { "extraData.application_id": rx },
            { "extraData.application": rx },
            { "extraData.applicationId": rx },
            { "extraData.application_no": rx },
            { "extraData.id_no": rx },
            { "extraData.job_reference_no": rx },
            { "extraData.unp": rx },
            { "extraData.clearance_id": rx },
            { "extraData.bmet_id": rx },
            { "extraData.reg_no": rx },
            { "extraData.serial_no": rx },
            { "extraData.certificate_number": rx },
            { "extraData.mp_no": rx },
            { "extraData.ref_no": rx },
            { "extraData.file_no": rx },
            { "extraData.entry_permit_no": rx },
            { "extraData.uid_no": rx },
            { "extraData.passport_no": rx },
            { "extraData.visa_grant_number": rx },
          ],
        });
      } else if (passport && visaNumber) {
        const rxPass = new RegExp(`^${escapeRegExp(passport)}$`, "i");
        const rxVisa = new RegExp(`^${escapeRegExp(visaNumber)}$`, "i");
        andClauses.push({
          $or: [
            { passportNumber: rxPass },
            { "extraData.passport_number": rxPass },
            { "extraData.passport": rxPass },
          ],
        });
        andClauses.push({
          $or: [
            { visaNumber: rxVisa },
            { refNumber: rxVisa },
            { "extraData.visa_grant_number": rxVisa },
            { "extraData.application_id": rxVisa },
            { "extraData.certificate_number": rxVisa },
          ],
        });
      } else if (passport) {
        const rxPass = new RegExp(`^${escapeRegExp(passport)}$`, "i");
        andClauses.push({
          $or: [
            { passportNumber: rxPass },
            { "extraData.passport_number": rxPass },
            { "extraData.passport": rxPass },
          ],
        });
      } else if (visaNumber) {
        const rxVisa = new RegExp(`^${escapeRegExp(visaNumber)}$`, "i");
        andClauses.push({
          $or: [
            { visaNumber: rxVisa },
            { refNumber: rxVisa },
            { "extraData.visa_grant_number": rxVisa },
            { "extraData.application_id": rxVisa },
            { "extraData.certificate_number": rxVisa },
          ],
        });
      }

      if (dob) {
        const rxDob = new RegExp(`^${escapeRegExp(dob)}`, "i");
        andClauses.push({
          $or: [
            { "extraData.date_of_birth": rxDob },
            { "extraData.dob": rxDob },
          ],
        });
      }

      if (nationality) {
        const rxNat = new RegExp(`^${escapeRegExp(nationality)}$`, "i");
        andClauses.push({
          $or: [
            { nationality: rxNat },
            { "extraData.nationality": rxNat },
          ],
        });
      }

      if (andClauses.length === 1) {
        Object.assign(filter, andClauses[0]);
      } else if (andClauses.length > 1) {
        filter.$and = andClauses;
      }
    }

    const record = await col.findOne(filter, {
      projection: {
        visaNumber: 1,
        refNumber: 1,
        fullName: 1,
        passportNumber: 1,
        nationality: 1,
        visaType: 1,
        issueDate: 1,
        expireDate: 1,
        status: 1,
        applicantImage: 1,
        extraData: 1,
      },
    });

    if (!record) {
      return NextResponse.json(
        { ok: false, message: "No matching record found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      record: { ...record, _id: String(record._id) },
    });
  } catch (err) {
    console.error("[api/verify]", err);
    return NextResponse.json(
      { ok: false, message: "Database error while verifying record." },
      { status: 500 }
    );
  }
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
