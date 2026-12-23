import { NextResponse } from "next/server";
import { NZ_SESSION_COOKIE } from "@/lib/newzealand/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, message: "Logged out." });
  res.cookies.set(NZ_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
