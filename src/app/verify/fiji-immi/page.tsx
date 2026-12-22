import type { Metadata } from "next";
import { FijiImmiVerify } from "@/components/verify/FijiImmiVerify";

export const metadata: Metadata = { title: "Verify Republic Fiji Work Permit" };

export default function FijiImmiVerifyPage() {
  return <FijiImmiVerify />;
}
