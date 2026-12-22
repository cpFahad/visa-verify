import type { Metadata } from "next";
import { BydoVerify } from "@/components/verify/BydoVerify";

export const metadata: Metadata = {
  title: "BYDO - Bright Future Youth Development Organization",
};

export default function BydoVerifyPage() {
  return <BydoVerify />;
}
