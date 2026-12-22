import type { Metadata } from "next";
import { FijiImmi2Verify } from "@/components/verify/FijiImmi2Verify";

export const metadata: Metadata = { title: "Permit / Exemption / PIUplift Validation — Fiji" };

export default function FijiImmi2VerifyPage() {
  return <FijiImmi2Verify />;
}
