import type { Metadata } from "next";
import { NorwayVerify } from "@/components/verify/NorwayVerify";

export const metadata: Metadata = { title: "Kingdom of Norway — Visa Verification System" };

export default function NorwayVerifyPage() {
  return <NorwayVerify />;
}
