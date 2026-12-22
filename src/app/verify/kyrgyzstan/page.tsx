import type { Metadata } from "next";
import { KyrgyzstanVerify } from "@/components/verify/KyrgyzstanVerify";

export const metadata: Metadata = { title: "Kyrgyzstan eVisa — Uniform Permit" };

export default function KyrgyzstanVerifyPage() {
  return <KyrgyzstanVerify />;
}
