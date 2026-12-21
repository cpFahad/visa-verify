import type { Metadata } from "next";
import { ArmeniaVerify } from "@/components/verify/ArmeniaVerify";

export const metadata: Metadata = {
  title: "Track Armenia Visa Status Online",
};

export default function ArmeniaVerifyPage() {
  return <ArmeniaVerify />;
}
