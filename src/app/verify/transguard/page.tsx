import type { Metadata } from "next";
import { TransguardVerify } from "@/components/verify/TransguardVerify";

export const metadata: Metadata = { title: "Verify Candidate Offer Letter — Transguard Group" };

export default function TransguardVerifyPage() {
  return <TransguardVerify />;
}
