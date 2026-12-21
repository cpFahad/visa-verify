import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { DOMAIN_SERVICES } from "@/config/domains";
import { listActiveDomains, resolveDomainByHost } from "@/lib/domains-db";
import { renderVerifyForDomain } from "@/lib/render-verify";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const matched = await resolveDomainByHost(host);
  if (matched) {
    return { title: matched.title };
  }
  return { title: "Visaguro Verify Portal" };
}

export default async function HomePage() {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const matched = await resolveDomainByHost(host);

  if (matched) {
    return renderVerifyForDomain(matched);
  }

  // Shown only on localhost or unmapped preview domains
  const dbDomains = await listActiveDomains();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">
          Visaguro Verify — Dynamic Multi-Domain Portal
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Current host:{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">
            {host || "unknown"}
          </code>
          . Manage all custom domains, verify pages &amp; link paths directly
          from <strong>visaguro-next → Developer → Domains Manager</strong>.
        </p>

        {dbDomains.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Domains from MongoDB ({dbDomains.length})
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {dbDomains.map((d) => {
                const path = d.verifyPath
                  ? d.verifyPath.startsWith("/")
                    ? d.verifyPath
                    : `/${d.verifyPath}`
                  : "";
                const href = `https://${d.domain}${path}`;
                return (
                  <a
                    key={d.domain}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 text-xs transition hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    <div className="font-mono font-bold text-slate-900">
                      {d.domain}
                      {d.verifyPath ? (
                        <span className="text-blue-600">{d.verifyPath}</span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-slate-600">
                      {d.title} · {d.categorySlug} ({d.verifyTemplate})
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Local Preview Routes ({DOMAIN_SERVICES.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {DOMAIN_SERVICES.map((service) => (
              <Link
                key={service.key}
                href={service.route}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-500 hover:bg-blue-50/40"
              >
                <div className="font-bold text-slate-900">{service.title}</div>
                <div className="mt-2 text-xs font-semibold text-blue-600">
                  Open {service.route} →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
