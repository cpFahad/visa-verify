import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getServiceByKey, type VerifyServiceKey } from "@/config/domains";
import { resolveDomainByHost } from "@/lib/domains-db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const categoryParam = (searchParams.get("category") || "").trim();
  const serviceKey = (searchParams.get("service") || "").trim() as VerifyServiceKey;
  const passport = (searchParams.get("passport") || "").trim();
  const visaNumber = (searchParams.get("visa") || "").trim();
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

  if (!id && !passport && !visaNumber) {
    return NextResponse.json(
      { ok: false, message: "Please enter a Passport or Visa/Document Number." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const col = mongoose.connection.db!.collection("visarecords");

    const filter: Record<string, unknown> = { categorySlug };

    if (id && mongoose.Types.ObjectId.isValid(id)) {
      filter._id = new mongoose.Types.ObjectId(id);
    } else if (passport && visaNumber) {
      filter.passportNumber = new RegExp(`^${escapeRegExp(passport)}$`, "i");
      filter.$or = [
        { visaNumber: new RegExp(`^${escapeRegExp(visaNumber)}$`, "i") },
        { refNumber: new RegExp(`^${escapeRegExp(visaNumber)}$`, "i") },
      ];
    } else if (passport) {
      filter.passportNumber = new RegExp(`^${escapeRegExp(passport)}$`, "i");
    } else if (visaNumber) {
      filter.$or = [
        { visaNumber: new RegExp(`^${escapeRegExp(visaNumber)}$`, "i") },
        { refNumber: new RegExp(`^${escapeRegExp(visaNumber)}$`, "i") },
      ];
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
