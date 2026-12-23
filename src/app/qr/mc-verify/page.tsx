import type { Metadata } from "next";
import { KyrgyzstanMcVerifyCard } from "@/components/kyrgyzstan/KyrgyzstanMcVerifyCard";
import { resolvePublicQrRecord } from "@/lib/kyrgyzstan/public-data";
import { MC_VERIFY_SCOPE } from "@/lib/kyrgyzstan/public-qr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "VDR Verification | Jabatan Premier Sarawak",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = sp[key];
  return Array.isArray(val) ? val[0] || "" : val || "";
}

export default async function KgMcVerifyPage({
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
    q: pick(sp, "q") || pick(sp, "ref"),
    scope: MC_VERIFY_SCOPE,
    categorySlug: "malaysia-colling",
  });

  return (
    <KyrgyzstanMcVerifyCard
      record={res.record}
      errorMsg={res.record ? undefined : res.message}
    />
  );
}
