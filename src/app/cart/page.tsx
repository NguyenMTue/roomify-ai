"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";

export default function CartPage() {
  const {
    items,
    isHydrated,
    totalItems,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-48 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-stone-900">
            Giỏ hàng của bạn đang trống
          </h1>
          <p className="mt-2 max-w-md text-sm text-stone-600">
            Hãy khám phá các món đồ decor hoặc tải ảnh căn phòng để AI gợi ý
            combo phù hợp ngân sách.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Xem cửa hàng
            </Link>
            <Link
              href="/ai-design"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100"
            >
              <Sparkles className="h-4 w-4" />
              Nhờ AI gợi ý combo
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Giỏ hàng ({totalItems} sản phẩm)
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Kiểm tra lại số lượng trước khi chuyển sang bước đặt hàng.
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa toàn bộ giỏ hàng
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Cart Item List */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:w-28">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-stone-900 sm:text-base">
                  {item.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-amber-700">
                  {formatVND(item.price)} / món
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      aria-label={`Giảm số lượng ${item.name}`}
                      className="p-2 text-stone-600 hover:bg-stone-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-semibold text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      aria-label={`Tăng số lượng ${item.name}`}
                      className="p-2 text-stone-600 hover:bg-stone-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-stone-900">
                      {formatVND(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Xóa ${item.name}`}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-4">
          <h2 className="text-lg font-bold text-stone-900">Tóm tắt đơn hàng</h2>

          <dl className="mt-4 space-y-2.5 border-b border-stone-100 pb-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-600">Tổng số lượng</dt>
              <dd className="font-semibold text-stone-900">{totalItems} món</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-600">Tạm tính</dt>
              <dd className="font-semibold text-stone-900">
                {formatVND(totalAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-600">Vận chuyển</dt>
              <dd className="font-medium text-emerald-700">Miễn phí nội thành</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-700">
              Tổng thanh toán
            </span>
            <span className="text-xl font-bold text-amber-700">
              {formatVND(totalAmount)}
            </span>
          </div>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Tiến hành đặt hàng
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/products"
            className="mt-3 block text-center text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            ← Tiếp tục chọn thêm đồ decor
          </Link>
        </aside>
      </div>
    </main>
  );
}
