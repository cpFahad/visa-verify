import type { Metadata } from "next";
import { MalaysiaCollingVerify } from "@/components/verify/MalaysiaCollingVerify";

export const metadata: Metadata = {
  title: "Malaysia-Colling VDR Verification",
};

export default function MalaysiaCollingVerifyPage() {
  return <MalaysiaCollingVerify />;
}
