import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Visa Verification Portal",
  description: "Multi-domain visa verification portal",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
