import { NextResponse } from "next/server";
import { BMET_SESSION_COOKIE, bmetCookieOptions } from "@/lib/bmet/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, message: "Logged out." });
  res.cookies.set(BMET_SESSION_COOKIE, "", {
    ...bmetCookieOptions(isHttps),
    maxAge: 0,
  });
  return res;
}
