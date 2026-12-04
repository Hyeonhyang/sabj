import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "시참대내",
  description: "시뮬레이션 참여 대기 시스템",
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
