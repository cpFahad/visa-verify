import { NextResponse } from "next/server";
import { getNzSessionUser } from "@/lib/newzealand/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getNzSessionUser();
  return NextResponse.json({ ok: true, user });
}
