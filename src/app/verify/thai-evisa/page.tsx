import type { Metadata } from "next";
import { ThaiEvisaVerify } from "@/components/verify/ThaiEvisaVerify";

export const metadata: Metadata = { title: "Check Visa Application Status — Thailand e-Visa" };

export default function ThaiEvisaVerifyPage() {
  return <ThaiEvisaVerify />;
}
