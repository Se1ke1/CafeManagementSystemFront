import type { Metadata } from "next";
import "./globals.css";
import { KioskProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "카페 키오스크",
  description: "카페 주문 키오스크",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">
        <KioskProvider>{children}</KioskProvider>
      </body>
    </html>
  );
}