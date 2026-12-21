import type { Metadata } from "next";
import { AustraliaVerify } from "@/components/verify/AustraliaVerify";

export const metadata: Metadata = {
  title: "Australia Visa Verification",
};

export default function AustraliaVerifyPage() {
  return <AustraliaVerify />;
}
