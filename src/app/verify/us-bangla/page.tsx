import type { Metadata } from "next";
import { UsBanglaVerify } from "@/components/verify/UsBanglaVerify";

export const metadata: Metadata = { title: "Ticket Verification — US-Bangla Airlines" };

export default function UsBanglaVerifyPage() {
  return <UsBanglaVerify />;
}
