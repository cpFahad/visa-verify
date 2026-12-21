import type { ResolvedDomain } from "@/lib/domains-db";
import { AlbaniaVerify } from "@/components/verify/AlbaniaVerify";
import { AustraliaVerify } from "@/components/verify/AustraliaVerify";
import { GenericVerify } from "@/components/verify/GenericVerify";

export function renderVerifyForDomain(matched: ResolvedDomain) {
  const effectiveTemplate =
    matched.verifyTemplate && matched.verifyTemplate !== "auto"
      ? matched.verifyTemplate
      : matched.categorySlug === "albania"
        ? "albania"
        : matched.categorySlug === "australia"
          ? "australia"
          : "generic";

  if (effectiveTemplate === "albania") return <AlbaniaVerify />;
  if (effectiveTemplate === "australia") return <AustraliaVerify />;
  return (
    <GenericVerify
      categorySlug={matched.categorySlug}
      title={matched.title}
    />
  );
}
