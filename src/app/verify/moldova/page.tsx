import type { Metadata } from "next";
import { MoldovaVerify } from "@/components/verify/MoldovaVerify";

export const metadata: Metadata = { title: "Republic of Moldova — Visa Verification System" };

export default function MoldovaVerifyPage() {
  return <MoldovaVerify />;
}
