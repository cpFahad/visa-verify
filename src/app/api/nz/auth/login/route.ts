import { NextResponse } from "next/server";
import {
  loginNzUser,
  nzCookieOptions,
  NZ_SESSION_COOKIE,
} from "@/lib/newzealand/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      email?: string;
      password?: string;
    };
    const result = await loginNzUser(
      body.identifier || body.email || "",
      body.password || ""
    );

    if (!result.ok || !result.token || !result.user) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: result.status }
      );
    }

    const res = NextResponse.json(
      { ok: true, message: result.message, user: result.user },
      { status: 200 }
    );
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    res.cookies.set(NZ_SESSION_COOKIE, result.token, nzCookieOptions(isHttps));
    return res;
  } catch (err) {
    console.error("[api/nz/auth/login]", err);
    return NextResponse.json(
      { ok: false, message: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
