import type { Metadata } from "next";
import { AlbaniaVerify } from "@/components/verify/AlbaniaVerify";

export const metadata: Metadata = {
  title: "Albania e-Visa Verification",
};

export default function AlbaniaVerifyPage() {
  return <AlbaniaVerify />;
}
