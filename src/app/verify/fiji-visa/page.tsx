import type { Metadata } from "next";
import { FijiVerify } from "@/components/verify/FijiVerify";

export const metadata: Metadata = { title: "Work Permit Verification — Fiji Immigration" };

export default function FijiVerifyPage() {
  return <FijiVerify />;
}
