import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { resolveDomainByHost } from "@/lib/domains-db";
import { renderVerifyForDomain } from "@/lib/render-verify";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const matched = await resolveDomainByHost(host);
  if (matched) return { title: matched.title };
  return { title: "Not Found" };
}

/**
 * Catch-all route so any custom `verifyPath` chosen by the Developer
 * inside `visaguro-next` (e.g. /check-status, /index.php, /vevo)
 * automatically renders the assigned verify page for that custom domain.
 */
export default async function CustomVerifyPathPage() {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const matched = await resolveDomainByHost(host);
  if (!matched) {
    notFound();
  }
  return renderVerifyForDomain(matched);
}
