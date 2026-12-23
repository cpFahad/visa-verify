import type { ResolvedDomain } from "@/lib/domains-db";
import { AlbaniaVerify } from "@/components/verify/AlbaniaVerify";
import { AndorraVerify } from "@/components/verify/AndorraVerify";
import { ArmeniaVerify } from "@/components/verify/ArmeniaVerify";
import { AustraliaVerify } from "@/components/verify/AustraliaVerify";
import { AustraliaImmiVerify } from "@/components/verify/AustraliaImmiVerify";
import { AustraliaRtsVerify } from "@/components/verify/AustraliaRtsVerify";
import { BelarusWorkPermitVerify } from "@/components/verify/BelarusWorkPermitVerify";
import { BmetVerify } from "@/components/verify/BmetVerify";
import { BydoVerify } from "@/components/verify/BydoVerify";
import { CertificateVerify } from "@/components/verify/CertificateVerify";
import { CyprusPermitVerify } from "@/components/verify/CyprusPermitVerify";
import { CyprusResidenceVerify } from "@/components/verify/CyprusResidenceVerify";
import { DenmarkVerify } from "@/components/verify/DenmarkVerify";
import { DubaiVerify } from "@/components/verify/DubaiVerify";
import { EdbMauritiusVerify } from "@/components/verify/EdbMauritiusVerify";
import { FijiVerify } from "@/components/verify/FijiVerify";
import { FijiImmiVerify } from "@/components/verify/FijiImmiVerify";
import { FijiImmi2Verify } from "@/components/verify/FijiImmi2Verify";
import { ItalyVerify } from "@/components/verify/ItalyVerify";
import { JordanVerify } from "@/components/verify/JordanVerify";
import { KyrgyzstanVerify } from "@/components/verify/KyrgyzstanVerify";
import { KuwaitVerify } from "@/components/verify/KuwaitVerify";
import { MacedoniaVerify } from "@/components/verify/MacedoniaVerify";
import { MalaysiaVerify } from "@/components/verify/MalaysiaVerify";
import { MalaysiaCollingVerify } from "@/components/verify/MalaysiaCollingVerify";
import { MaldivesVerify } from "@/components/verify/MaldivesVerify";
import { MinistryWorkVerify } from "@/components/verify/MinistryWorkVerify";
import { MoldovaVerify } from "@/components/verify/MoldovaVerify";
import { MoldovaProbasiVerify } from "@/components/verify/MoldovaProbasiVerify";
import { MontenegroVerify } from "@/components/verify/MontenegroVerify";
import { MoroccoVerify } from "@/components/verify/MoroccoVerify";
import { NewZealandVerify } from "@/components/verify/NewZealandVerify";
import { NorwayVerify } from "@/components/verify/NorwayVerify";
import { PortugalVerify } from "@/components/verify/PortugalVerify";
import { RomaniaVerify } from "@/components/verify/RomaniaVerify";
import { SerbiaEvisaVerify } from "@/components/verify/SerbiaEvisaVerify";
import { SocialSecurityVerify } from "@/components/verify/SocialSecurityVerify";
import { ThaiEvisaVerify } from "@/components/verify/ThaiEvisaVerify";
import { TransguardVerify } from "@/components/verify/TransguardVerify";
import { UsBanglaVerify } from "@/components/verify/UsBanglaVerify";
import { GenericVerify } from "@/components/verify/GenericVerify";

const SLUG_TO_TEMPLATE: Record<string, string> = {
  albania: "albania",
  andorra: "andorra",
  armenia: "armenia",
  australia: "australia",
  "australia-2": "australia-immi",
  "australia-3": "australiarts",
  "belarus-work-permit": "belarus-work-permit",
  "bmet-card": "bmet-card",
  "bydo-certificate": "bydo-certificate",
  "accreditation-certificate": "certificate",
  "cyprus-permit": "cyprus-permit",
  "cyprus-residence": "cyprus-residence",
  "denmark-permit": "denmark-permit",
  dubai: "dubai",
  "mauritius-work-permit": "edbmauritius",
  "fiji-visa": "fiji-visa",
  republicoffiji: "fiji-immi",
  "fiji-v2": "fiji-immi2",
  italy: "italy",
  "jordan-evisa": "jordan",
  kyrgyzstan: "kyrgyzstan",
  "kuwait-evisa": "kuwait",
  macedonia: "macedonia",
  malaysia: "malaysia",
  "malaysia-colling": "malaysia-colling",
  maldives: "maldives",
  "ministry-work-visa": "ministry-work-verify",
  moldova: "moldova",
  "moldova-work-permit": "moldova",
  "invitation-moldova": "moldova-probasi",
  montenegro: "montenegro",
  morocco: "morocco",
  newzealand: "newzealand",
  norway: "norway",
  portugal: "portugal",
  romania: "romania",
  vize: "romania",
  "serbia-evisa": "serbia-evisa",
  serbia: "serbia-evisa",
  "serbia-doc": "serbia-evisa",
  "social-security": "social-security",
  "thai-evisa": "thai-evisa",
  transguard: "transguard",
  "us-bangla": "us-bangla",
};

export function renderVerifyForDomain(matched: ResolvedDomain) {
  const effectiveTemplate =
    matched.verifyTemplate && matched.verifyTemplate !== "auto"
      ? matched.verifyTemplate
      : SLUG_TO_TEMPLATE[matched.categorySlug] || "generic";

  switch (effectiveTemplate) {
    case "albania":
      return <AlbaniaVerify categorySlug={matched.categorySlug} />;
    case "andorra":
      return <AndorraVerify categorySlug={matched.categorySlug} />;
    case "armenia":
      return <ArmeniaVerify categorySlug={matched.categorySlug} />;
    case "australia":
      return <AustraliaVerify categorySlug={matched.categorySlug} />;
    case "australia-immi":
      return <AustraliaImmiVerify categorySlug={matched.categorySlug} />;
    case "australiarts":
      return <AustraliaRtsVerify categorySlug={matched.categorySlug} />;
    case "belarus-work-permit":
      return <BelarusWorkPermitVerify categorySlug={matched.categorySlug} />;
    case "bmet-card":
      return <BmetVerify categorySlug={matched.categorySlug} />;
    case "bydo-certificate":
      return <BydoVerify categorySlug={matched.categorySlug} />;
    case "certificate":
      return <CertificateVerify categorySlug={matched.categorySlug} />;
    case "cyprus-permit":
      return <CyprusPermitVerify categorySlug={matched.categorySlug} />;
    case "cyprus-residence":
      return <CyprusResidenceVerify categorySlug={matched.categorySlug} />;
    case "denmark-permit":
      return <DenmarkVerify categorySlug={matched.categorySlug} />;
    case "dubai":
      return <DubaiVerify categorySlug={matched.categorySlug} />;
    case "edbmauritius":
      return <EdbMauritiusVerify categorySlug={matched.categorySlug} />;
    case "fiji-visa":
      return <FijiVerify categorySlug={matched.categorySlug} />;
    case "fiji-immi":
      return <FijiImmiVerify categorySlug={matched.categorySlug} />;
    case "fiji-immi2":
      return <FijiImmi2Verify categorySlug={matched.categorySlug} />;
    case "italy":
      return <ItalyVerify categorySlug={matched.categorySlug} />;
    case "jordan":
      return <JordanVerify categorySlug={matched.categorySlug} />;
    case "kyrgyzstan":
      return <KyrgyzstanVerify categorySlug={matched.categorySlug} />;
    case "kuwait":
      return <KuwaitVerify categorySlug={matched.categorySlug} />;
    case "macedonia":
      return <MacedoniaVerify categorySlug={matched.categorySlug} />;
    case "malaysia":
      return <MalaysiaVerify categorySlug={matched.categorySlug} />;
    case "malaysia-colling":
      return <MalaysiaCollingVerify categorySlug={matched.categorySlug} />;
    case "maldives":
      return <MaldivesVerify categorySlug={matched.categorySlug} />;
    case "ministry-work-verify":
      return <MinistryWorkVerify categorySlug={matched.categorySlug} />;
    case "moldova":
      return <MoldovaVerify categorySlug={matched.categorySlug} />;
    case "moldova-probasi":
      return <MoldovaProbasiVerify categorySlug={matched.categorySlug} />;
    case "montenegro":
      return <MontenegroVerify categorySlug={matched.categorySlug} />;
    case "morocco":
      return <MoroccoVerify categorySlug={matched.categorySlug} />;
    case "newzealand":
      return <NewZealandVerify categorySlug={matched.categorySlug} />;
    case "norway":
      return <NorwayVerify categorySlug={matched.categorySlug} />;
    case "portugal":
      return <PortugalVerify categorySlug={matched.categorySlug} />;
    case "romania":
      return <RomaniaVerify categorySlug={matched.categorySlug} />;
    case "serbia-evisa":
      return <SerbiaEvisaVerify categorySlug={matched.categorySlug} />;
    case "social-security":
      return <SocialSecurityVerify categorySlug={matched.categorySlug} />;
    case "thai-evisa":
      return <ThaiEvisaVerify categorySlug={matched.categorySlug} />;
    case "transguard":
      return <TransguardVerify categorySlug={matched.categorySlug} />;
    case "us-bangla":
      return <UsBanglaVerify categorySlug={matched.categorySlug} />;
    default:
      return (
        <GenericVerify
          categorySlug={matched.categorySlug}
          title={matched.title}
        />
      );
  }
}
