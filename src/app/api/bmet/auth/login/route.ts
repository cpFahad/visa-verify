import { NextResponse } from "next/server";
import {
  BMET_SESSION_COOKIE,
  bmetCookieOptions,
  loginBmetUser,
} from "@/lib/bmet/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };
    const rememberMe = body.rememberMe === true;
    const r = await loginBmetUser(
      body.email || "",
      body.password || "",
      rememberMe
    );
    if (!r.ok || !r.token || !r.user) {
      return NextResponse.json(
        { ok: false, message: r.message },
        { status: r.status }
      );
    }
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    const res = NextResponse.json({
      ok: true,
      message: r.message,
      user: r.user,
    });
    res.cookies.set(
      BMET_SESSION_COOKIE,
      r.token,
      bmetCookieOptions(isHttps, rememberMe)
    );
    return res;
  } catch (err) {
    console.error("[api/bmet/auth/login]", err);
    return NextResponse.json(
      { ok: false, message: "Login failed." },
      { status: 500 }
    );
  }
}
