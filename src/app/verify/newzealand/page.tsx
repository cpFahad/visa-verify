import type { Metadata } from "next";
import { NewZealandVerify } from "@/components/verify/NewZealandVerify";

export const metadata: Metadata = {
  title: "The Visa Verification Service — New Zealand Immigration",
};

export default function NewZealandVerifyPage() {
  return <NewZealandVerify />;
}
