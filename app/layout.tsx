import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import "./admin.css";

export const metadata: Metadata = {
  title: "BukuKas — Catatan keuangan bersama",
  description: "Catat dan pantau arus kas dengan rapi bersama BukuKas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
