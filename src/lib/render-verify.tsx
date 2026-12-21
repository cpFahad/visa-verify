import type { ResolvedDomain } from "@/lib/domains-db";
import { AlbaniaVerify } from "@/components/verify/AlbaniaVerify";
import { AndorraVerify } from "@/components/verify/AndorraVerify";
import { ArmeniaVerify } from "@/components/verify/ArmeniaVerify";
import { AustraliaVerify } from "@/components/verify/AustraliaVerify";
import { GenericVerify } from "@/components/verify/GenericVerify";

export function renderVerifyForDomain(matched: ResolvedDomain) {
  const effectiveTemplate =
    matched.verifyTemplate && matched.verifyTemplate !== "auto"
      ? matched.verifyTemplate
      : matched.categorySlug === "albania"
        ? "albania"
        : matched.categorySlug === "andorra"
          ? "andorra"
          : matched.categorySlug === "armenia"
            ? "armenia"
            : matched.categorySlug === "australia"
              ? "australia"
              : "generic";

  if (effectiveTemplate === "albania") {
    return <AlbaniaVerify categorySlug={matched.categorySlug} />;
  }
  if (effectiveTemplate === "andorra") {
    return <AndorraVerify categorySlug={matched.categorySlug} />;
  }
  if (effectiveTemplate === "armenia") {
    return <ArmeniaVerify categorySlug={matched.categorySlug} />;
  }
  if (effectiveTemplate === "australia") return <AustraliaVerify />;
  return (
    <GenericVerify
      categorySlug={matched.categorySlug}
      title={matched.title}
    />
  );
}
