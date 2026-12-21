import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getServiceByKey, type VerifyServiceKey } from "@/config/domains";
import { resolveDomainByHost } from "@/lib/domains-db";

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

  // Resolve categorySlug from host mapping in MongoDB first (most secure),
  // falling back to explicit ?category= or ?service= for local preview routes.
  const host =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const hostMatch = await resolveDomainByHost(host);
  const service = serviceKey ? getServiceByKey(serviceKey) : undefined;
  const categorySlug =
    hostMatch?.categorySlug || categoryParam || service?.categorySlug || "";

  if (!categorySlug) {
    return NextResponse.json(
      { ok: false, message: "Domain is not mapped to any visa category." },
      { status: 400 }
    );
  }

  if (!id && !passport && !visaNumber && !keyword) {
    return NextResponse.json(
      { ok: false, message: "Please enter a Passport, Visa Grant, or Application ID." },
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
            { "extraData.passport_number": rxKey },
            { "extraData.boxNumber": rxKey },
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
            { "extraData.bei_number": rx },
            { "extraData.passport": rx },
            { "extraData.passport_number": rx },
            { "extraData.application_id": rx },
            { "extraData.application": rx },
            { "extraData.applicationId": rx },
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
