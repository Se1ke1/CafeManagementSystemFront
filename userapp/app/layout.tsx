import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { KioskProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "셀프 주문",
  description: "카페 셀프 주문 키오스크",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-dvh antialiased">
        <KioskProvider>{children}</KioskProvider>
      </body>
    </html>
  );
}