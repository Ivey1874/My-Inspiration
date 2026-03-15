import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "每日灵感胶囊",
  description: "记录心情，收获灵感",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 antialiased">
        {children}
      </body>
    </html>
  );
}
