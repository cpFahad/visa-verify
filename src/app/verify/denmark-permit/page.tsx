import type { Metadata } from "next";
import { DenmarkVerify } from "@/components/verify/DenmarkVerify";

export const metadata: Metadata = { title: "Track your application | vfsglobal - Denmark in Bangladesh" };

export default function DenmarkVerifyPage() {
  return <DenmarkVerify />;
}
