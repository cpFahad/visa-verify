import { NextResponse } from "next/server";
import { getBmetSessionUser } from "@/lib/bmet/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getBmetSessionUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, user: null },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { ok: true, user },
    { headers: { "Cache-Control": "no-store" } }
  );
}
