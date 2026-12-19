import Link from "next/link";
import { Database, Sparkles } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/ai-design", label: "AI Thiết kế Phòng" },
  { href: "/products", label: "Cửa hàng Decor" },
  { href: "/cart", label: "Giỏ hàng" },
  { href: "/admin", label: "Quản trị" },
];

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-base font-bold text-stone-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span>Roomify AI</span>
          </div>
          <p className="text-xs text-stone-500">
            Ứng dụng AI tư vấn cải tạo phòng theo ngân sách &amp; đặt mua đồ decor.
          </p>
          <p className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
            <Database className="h-3.5 w-3.5 text-amber-600" />
            Xây dựng trên Next.js 15 App Router, MongoDB Atlas (Mongoose) &amp;
            Google Gemini Vision.
          </p>
        </div>

        <nav
          aria-label="Liên kết chân trang"
          className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-stone-600"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-stone-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
