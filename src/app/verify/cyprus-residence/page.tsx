import type { Metadata } from "next";
import { CyprusResidenceVerify } from "@/components/verify/CyprusResidenceVerify";

export const metadata: Metadata = { title: "Civil Residence in Cyprus — Official Immigration Portal" };

export default function CyprusResidenceVerifyPage() {
  return <CyprusResidenceVerify />;
}
