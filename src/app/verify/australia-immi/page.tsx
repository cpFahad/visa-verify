import type { Metadata } from "next";
import { AustraliaImmiVerify } from "@/components/verify/AustraliaImmiVerify";

export const metadata: Metadata = {
  title: "Australia Immi Work Permit Verification — Department of Home Affairs",
};

export default function AustraliaImmiVerifyPage() {
  return <AustraliaImmiVerify />;
}
