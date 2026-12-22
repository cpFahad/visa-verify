import type { Metadata } from "next";
import { KuwaitVerify } from "@/components/verify/KuwaitVerify";

export const metadata: Metadata = { title: "Official Kuwait Visa Verification Portal" };

export default function KuwaitVerifyPage() {
  return <KuwaitVerify />;
}
