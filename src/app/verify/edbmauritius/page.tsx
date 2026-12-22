import type { Metadata } from "next";
import { EdbMauritiusVerify } from "@/components/verify/EdbMauritiusVerify";

export const metadata: Metadata = { title: "Mauritius Business Licensing Platform — EDB" };

export default function EdbMauritiusVerifyPage() {
  return <EdbMauritiusVerify />;
}
