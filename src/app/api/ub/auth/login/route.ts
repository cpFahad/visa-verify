import { NextResponse } from "next/server";
import { loginUbUser, ubCookieOptions, UB_SESSION_COOKIE } from "@/lib/us-bangla/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      email?: string;
      password?: string;
    };
    const r = await loginUbUser(body.identifier || body.email || "", body.password || "");
    if (!r.ok || !r.token || !r.user) {
      return NextResponse.json({ ok: false, message: r.message }, { status: r.status });
    }
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    const res = NextResponse.json({ ok: true, message: r.message, user: r.user });
    res.cookies.set(UB_SESSION_COOKIE, r.token, ubCookieOptions(isHttps));
    return res;
  } catch (err) {
    console.error("[api/ub/auth/login]", err);
    return NextResponse.json({ ok: false, message: "Login failed." }, { status: 500 });
  }
}
