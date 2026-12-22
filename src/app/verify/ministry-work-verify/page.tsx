import type { Metadata } from "next";
import { MinistryWorkVerify } from "@/components/verify/MinistryWorkVerify";

export const metadata: Metadata = { title: "IGM Moldova — Work Permit Decision Verification" };

export default function MinistryWorkVerifyPage() {
  return <MinistryWorkVerify />;
}
