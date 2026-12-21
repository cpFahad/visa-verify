import type { Metadata } from "next";
import { AndorraVerify } from "@/components/verify/AndorraVerify";

export const metadata: Metadata = {
  title: "Government of Andorra — eVisa Portal Status Check",
};

export default function AndorraVerifyPage() {
  return <AndorraVerify />;
}
