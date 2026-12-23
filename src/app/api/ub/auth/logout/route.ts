import { NextResponse } from "next/server";
import { UB_SESSION_COOKIE } from "@/lib/us-bangla/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, message: "Logged out." });
  res.cookies.set(UB_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
