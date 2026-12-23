import { NextResponse } from "next/server";
import { registerNzUser } from "@/lib/newzealand/auth";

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
    const result = await registerNzUser({
      familyName: body.familyName || "",
      givenNames: body.givenNames || "",
      email: body.email || "",
      password: body.password || "",
      confirmPassword: body.confirmPassword || "",
    });
    return NextResponse.json(
      { ok: result.ok, message: result.message },
      { status: result.status }
    );
  } catch (err) {
    console.error("[api/nz/auth/register]", err);
    return NextResponse.json(
      { ok: false, message: "Failed to create account." },
      { status: 500 }
    );
  }
}
