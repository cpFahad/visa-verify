import type { Metadata } from "next";
import { CertificateVerify } from "@/components/verify/CertificateVerify";

export const metadata: Metadata = { title: "Certificate Verification - PACC" };

export default function CertificateVerifyPage() {
  return <CertificateVerify />;
}
