import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { DOMAIN_SERVICES } from "@/config/domains";
import {
  listActiveDomains,
  resolveDomainByHost,
  type ResolvedDomain,
} from "@/lib/domains-db";
import { renderVerifyForDomain } from "@/lib/render-verify";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function isLocalPortalHost(rawHost: string): boolean {
  const hostOnly = rawHost
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "");
  return (
    hostOnly === "localhost" ||
    hostOnly === "127.0.0.1" ||
    hostOnly === "0.0.0.0" ||
    hostOnly.endsWith(".local") ||
    hostOnly.endsWith(".localhost")
  );
}

function isLocalDomain(d: ResolvedDomain): boolean {
  return (
    d.environment === "local" ||
    d.domain.startsWith("localhost") ||
    d.domain.startsWith("127.0.0.1") ||
    d.domain.endsWith(".local") ||
    d.domain.includes(":")
  );
}

function hasVerifyQuery(
  sp: Record<string, string | string[] | undefined>
): boolean {
  return ["id", "q", "passport", "visa", "token", "verified", "ref"].some(
    (k) => {
      const v = sp[k];
      return Array.isArray(v) ? Boolean(v[0]) : Boolean(v);
    }
  );
}

function buildDomainHref(d: ResolvedDomain): string {
  const path = d.verifyPath
    ? d.verifyPath.startsWith("/")
      ? d.verifyPath
      : `/${d.verifyPath}`
    : "";
  return `${isLocalDomain(d) ? "http" : "https"}://${d.domain}${path}`;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const sp = await searchParams;
  const matched = await resolveDomainByHost(host);
  if (matched && (!isLocalPortalHost(host) || hasVerifyQuery(sp))) {
    return { title: matched.title };
  }
  return { title: "Visaguro Verify Portal" };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host") || "";
  const sp = await searchParams;
  const matched = await resolveDomainByHost(host);

  // Live custom domains always open their assigned verify portal.
  // On localhost, only open the mapped portal if a verify query param is present
  // (e.g. ?id=... or ?q=...); plain root "/" shows all live, local & verify links.
  if (matched && (!isLocalPortalHost(host) || hasVerifyQuery(sp))) {
    return renderVerifyForDomain(matched);
  }

  const dbDomains = await listActiveDomains();
  const liveDomains = dbDomains.filter((d) => !isLocalDomain(d));
  const localDomains = dbDomains.filter((d) => isLocalDomain(d));

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Visaguro Verify — Dynamic Multi-Domain Portal
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Current host:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                {host || "unknown"}
              </code>
              . Manage custom &amp; local domains inside{" "}
              <strong>visaguro-next → Developer → Domains Manager</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
              Live: {liveDomains.length}
            </span>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-800">
              Local: {localDomains.length}
            </span>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-800">
              Verify Pages: {DOMAIN_SERVICES.length}
            </span>
          </div>
        </div>

        {/* Live Vercel Domains */}
        <section className="mt-6">
          <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            Live Domains — Vercel ({liveDomains.length})
          </h2>
          {liveDomains.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
              No live Vercel domains configured in MongoDB yet.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {liveDomains.map((d) => {
                const href = buildDomainHref(d);
                return (
                  <a
                    key={`live-${d.domain}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 text-xs transition hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate font-mono font-bold text-slate-900">
                        {d.domain}
                        {d.verifyPath ? (
                          <span className="text-blue-600">{d.verifyPath}</span>
                        ) : null}
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                        Live
                      </span>
                    </div>
                    <div className="mt-1 text-slate-600">
                      {d.title} · {d.categorySlug} ({d.verifyTemplate})
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        {/* Local MongoDB Domains */}
        <section className="mt-7">
          <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
            Local Domains — MongoDB ({localDomains.length})
          </h2>
          {localDomains.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
              No local domains configured in MongoDB yet.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {localDomains.map((d) => {
                const href = buildDomainHref(d);
                return (
                  <a
                    key={`local-${d.domain}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-xs transition hover:border-indigo-400 hover:bg-indigo-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate font-mono font-bold text-slate-900">
                        {d.domain}
                        {d.verifyPath ? (
                          <span className="text-blue-600">{d.verifyPath}</span>
                        ) : null}
                      </div>
                      <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                        Local
                      </span>
                    </div>
                    <div className="mt-1 text-slate-600">
                      {d.title} · {d.categorySlug} ({d.verifyTemplate})
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        {/* All Built-in Verify Page Routes */}
        <section className="mt-7">
          <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600">
            All Verify Page Links ({DOMAIN_SERVICES.length})
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAIN_SERVICES.map((service) => (
              <Link
                key={service.key}
                href={service.route}
                className="rounded-xl border border-slate-200 p-3.5 transition hover:border-blue-500 hover:bg-blue-50/40"
              >
                <div className="text-sm font-bold text-slate-900">
                  {service.title}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500">
                    {service.categorySlug}
                  </span>
                  <span className="font-semibold text-blue-600">
                    {service.route} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
