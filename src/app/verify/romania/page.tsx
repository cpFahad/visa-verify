import type { Metadata } from "next";
import { RomaniaVerify } from "@/components/verify/RomaniaVerify";

export const metadata: Metadata = { title: "Check visa sticker — Ministry of Foreign Affairs of Romania" };

export default function RomaniaVerifyPage() {
  return <RomaniaVerify />;
}
