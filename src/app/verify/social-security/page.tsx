import type { Metadata } from "next";
import { SocialSecurityVerify } from "@/components/verify/SocialSecurityVerify";

export const metadata: Metadata = { title: "Social Security — Kare Kod Validasyonu" };

export default function SocialSecurityVerifyPage() {
  return <SocialSecurityVerify />;
}
