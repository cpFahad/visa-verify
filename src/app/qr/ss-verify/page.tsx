import type { Metadata } from "next";
import { KyrgyzstanSsVerifyCard } from "@/components/kyrgyzstan/KyrgyzstanSsVerifyCard";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import { SS_VERIFY_SCOPE } from "@/lib/kyrgyzstan/public-qr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pre-Permit Verification | Ministry of Labour and Social Security",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = sp[key];
  return Array.isArray(val) ? val[0] || "" : val || "";
}

export default async function KgSsVerifyPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const res = await resolvePublicQrRecord({
    id: pick(sp, "id"),
    exp: pick(sp, "exp"),
    sig: pick(sp, "sig"),
    token: pick(sp, "token"),
    q: pick(sp, "q") || pick(sp, "passport"),
    scope: SS_VERIFY_SCOPE,
    categorySlug: "social-security",
  });

  return (
    <KyrgyzstanSsVerifyCard
      record={res.record}
      errorMsg={res.record ? undefined : res.message}
    />
  );
}
