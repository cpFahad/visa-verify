import type { Metadata } from "next";
import { SerbiaEvisaVerify } from "@/components/verify/SerbiaEvisaVerify";

export const metadata: Metadata = { title: "Serbia eVisa — Verification Portal" };

export default function SerbiaEvisaVerifyPage() {
  return <SerbiaEvisaVerify />;
}
