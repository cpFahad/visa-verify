import type { Metadata } from "next";
import { AustraliaRtsVerify } from "@/components/verify/AustraliaRtsVerify";

export const metadata: Metadata = {
  title: "LawDepot | Employment Contract Verification Australia",
};

export default function AustraliaRtsVerifyPage() {
  return <AustraliaRtsVerify />;
}
