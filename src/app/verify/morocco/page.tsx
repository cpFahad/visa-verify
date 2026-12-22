import type { Metadata } from "next";
import { MoroccoVerify } from "@/components/verify/MoroccoVerify";

export const metadata: Metadata = { title: "Verify Morocco eVisa Authenticity — VisaHQ" };

export default function MoroccoVerifyPage() {
  return <MoroccoVerify />;
}
