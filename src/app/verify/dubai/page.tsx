import type { Metadata } from "next";
import { DubaiVerify } from "@/components/verify/DubaiVerify";

export const metadata: Metadata = { title: "The United Arab Emirates' Government Platform — U.AE" };

export default function DubaiVerifyPage() {
  return <DubaiVerify />;
}
