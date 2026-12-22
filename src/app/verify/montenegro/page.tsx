import type { Metadata } from "next";
import { MontenegroVerify } from "@/components/verify/MontenegroVerify";

export const metadata: Metadata = { title: "Government of Montenegro — eVisa Portal Status Check" };

export default function MontenegroVerifyPage() {
  return <MontenegroVerify />;
}
