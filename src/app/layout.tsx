import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "카페 관리 시스템",
  description: "카페 관리 시스템 직원 화면",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}