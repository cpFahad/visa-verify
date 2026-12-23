import { NextResponse } from "next/server";
import { getUbSessionUser } from "@/lib/us-bangla/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getUbSessionUser();
  return NextResponse.json({ ok: true, user });
}
