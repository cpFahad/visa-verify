import type { Metadata } from "next";
import { BmetVerify } from "@/components/verify/BmetVerify";

export const metadata: Metadata = {
  title: "BMET Emigration Clearance Verification",
};

export default function BmetVerifyPage() {
  return <BmetVerify />;
}
