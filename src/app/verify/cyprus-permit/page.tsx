import type { Metadata } from "next";
import { CyprusPermitVerify } from "@/components/verify/CyprusPermitVerify";

export const metadata: Metadata = { title: "Cyprus Permit — Track Your Application" };

export default function CyprusPermitVerifyPage() {
  return <CyprusPermitVerify />;
}
