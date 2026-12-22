import type { Metadata } from "next";
import { MoldovaProbasiVerify } from "@/components/verify/MoldovaProbasiVerify";

export const metadata: Metadata = { title: "Check visa — eVisa Moldova" };

export default function MoldovaProbasiVerifyPage() {
  return <MoldovaProbasiVerify />;
}
