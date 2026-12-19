import Link from "next/link";
import { Compass, Home, ShoppingBag, Sparkles } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-16">
      <div className="w-full rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-amber-700">
          Lỗi 404
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          Không tìm thấy trang này
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            <Home className="h-4 w-4" />
            Trang chủ
          </Link>
          <Link
            href="/ai-design"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            <Sparkles className="h-4 w-4" />
            AI Thiết kế
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <ShoppingBag className="h-4 w-4" />
            Cửa hàng
          </Link>
        </div>
      </div>
    </main>
  );
}
