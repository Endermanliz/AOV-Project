import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getLatestPatch } from "@/lib/data";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Liên Quân Meta Hub — Thông số Tướng, Ngọc, Trang bị & Phù hiệu",
  description:
    "Nền tảng tra cứu thông số tướng, trang bị, bảng ngọc, phù hiệu Liên Quân Mobile với hệ thống tự động đồng bộ Patch Note bằng AI.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const latestPatch = await getLatestPatch();

  return (
    <html lang="vi">
      <body className={`${inter.className} min-h-screen bg-aov-bg text-slate-100 antialiased`}>
        <AppShell patchVersion={latestPatch.version}>{children}</AppShell>
      </body>
    </html>
  );
}
