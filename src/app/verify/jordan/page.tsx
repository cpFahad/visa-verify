import type { Metadata } from "next";
import { JordanVerify } from "@/components/verify/JordanVerify";

export const metadata: Metadata = { title: "Hashemite Kingdom of Jordan — E-Visa Portal" };

export default function JordanVerifyPage() {
  return <JordanVerify />;
}
