import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "카페 직원용 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
