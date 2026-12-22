import type { Metadata } from "next";
import { BelarusWorkPermitVerify } from "@/components/verify/BelarusWorkPermitVerify";

export const metadata: Metadata = {
  title: "Work Permits in Belarus — Work Permit Check",
};

export default function BelarusWorkPermitVerifyPage() {
  return <BelarusWorkPermitVerify />;
}
