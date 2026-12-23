import { NextResponse } from "next/server";
import { registerUbUser } from "@/lib/us-bangla/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      familyName?: string;
      givenNames?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    };
    const r = await registerUbUser({
      familyName: body.familyName || "",
      givenNames: body.givenNames || "",
      email: body.email || "",
      password: body.password || "",
      confirmPassword: body.confirmPassword || "",
    });
    return NextResponse.json({ ok: r.ok, message: r.message }, { status: r.status });
  } catch (err) {
    console.error("[api/ub/auth/register]", err);
    return NextResponse.json({ ok: false, message: "Failed to create account." }, { status: 500 });
  }
}
