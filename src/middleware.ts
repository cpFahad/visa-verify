import { NextResponse } from "next/server";

/**
 * Dynamic domain-to-category resolution runs inside `src/app/page.tsx`
 * (Node.js runtime) so it can read MongoDB `verifydomains` directly with
 * zero code edits or redeploys.
 */
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
