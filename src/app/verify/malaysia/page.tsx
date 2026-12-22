import type { Metadata } from "next";
import { MalaysiaVerify } from "@/components/verify/MalaysiaVerify";

export const metadata: Metadata = { title: "Check Malaysia eVISA Authenticity" };

export default function MalaysiaVerifyPage() {
  return <MalaysiaVerify />;
}
