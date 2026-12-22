import type { Metadata } from "next";
import { ItalyVerify } from "@/components/verify/ItalyVerify";

export const metadata: Metadata = { title: "Republic of Italy — Visa Verification System" };

export default function ItalyVerifyPage() {
  return <ItalyVerify />;
}
