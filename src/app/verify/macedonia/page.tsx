import type { Metadata } from "next";
import { MacedoniaVerify } from "@/components/verify/MacedoniaVerify";

export const metadata: Metadata = { title: "Check Visa Application Status — North Macedonia" };

export default function MacedoniaVerifyPage() {
  return <MacedoniaVerify />;
}
