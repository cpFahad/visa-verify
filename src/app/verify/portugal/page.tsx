import type { Metadata } from "next";
import { PortugalVerify } from "@/components/verify/PortugalVerify";

export const metadata: Metadata = { title: "Republic of Portugal — Visa Verification System" };

export default function PortugalVerifyPage() {
  return <PortugalVerify />;
}
