import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roomify AI — Tư vấn & Cải tạo Không gian Phòng",
  description:
    "Ứng dụng AI tư vấn cải tạo phòng từ ảnh theo ngân sách và đặt mua đồ decor xây dựng trên Next.js & MongoDB.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen antialiased">
        <CartProvider>
          <Navbar />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
