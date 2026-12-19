"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/ai-design", label: "AI Thiết kế" },
  { href: "/products", label: "Cửa hàng" },
  { href: "/admin", label: "Admin" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalItems, isHydrated } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-stone-900 sm:text-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-600 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>Roomify AI</span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="flex items-center gap-1 overflow-x-auto sm:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                  isActive
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/cart"
          aria-label="Giỏ hàng"
          className={`relative inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
            pathname.startsWith("/cart") || pathname.startsWith("/checkout")
              ? "border-amber-600 bg-amber-50 text-amber-800"
              : "border-stone-200 bg-white text-stone-800 hover:bg-stone-50"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span className="hidden sm:inline">Giỏ hàng</span>
          {isHydrated && totalItems > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-600 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
              {totalItems}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
