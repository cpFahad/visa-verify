import type { Metadata } from "next";
import { MaldivesVerify } from "@/components/verify/MaldivesVerify";

export const metadata: Metadata = { title: "Maldives Immigration — Work Permit Verification" };

export default function MaldivesVerifyPage() {
  return <MaldivesVerify />;
}
