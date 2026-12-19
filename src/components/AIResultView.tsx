"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Lightbulb,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { formatVND } from "@/lib/format";
import type { AISessionDTO, CartStorageItem } from "@/types/ai";

interface AIResultViewProps {
  session: AISessionDTO;
  onAddCombo?: (items: CartStorageItem[]) => void;
}

const CART_STORAGE_KEY = "roomify_cart";

export default function AIResultView({
  session,
  onAddCombo,
}: AIResultViewProps) {
  const [addedBanner, setAddedBanner] = useState<string>("");

  useEffect(() => {
    setAddedBanner("");
  }, [session._id]);

  const budgetPercent =
    session.budget > 0
      ? Math.min(
          100,
          Math.round((session.totalEstimatedPrice / session.budget) * 100)
        )
      : 0;
  const remainingBudget = Math.max(
    0,
    session.budget - session.totalEstimatedPrice
  );

  function handleAddAllToCart() {
    const comboItems: CartStorageItem[] = session.recommendedProducts.map(
      (product) => ({
        productId: product.productId,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1,
      })
    );

    if (onAddCombo) {
      onAddCombo(comboItems);
    } else if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        const existing: CartStorageItem[] = raw ? JSON.parse(raw) : [];
        const merged = Array.isArray(existing) ? [...existing] : [];

        for (const item of comboItems) {
          const found = merged.find((x) => x.productId === item.productId);
          if (found) {
            found.quantity += item.quantity;
          } else {
            merged.push(item);
          }
        }

        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event("roomify-cart-updated"));
      } catch {
        // Ignore storage quota errors cleanly
      }
    }

    setAddedBanner(
      `Đã thêm ${comboItems.length} sản phẩm (tổng ${formatVND(session.totalEstimatedPrice)}) vào giỏ hàng!`
    );
  }

  return (
    <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      {/* Header Summary */}
      <div className="flex flex-col gap-4 border-b border-stone-100 pb-5 sm:flex-row sm:items-center">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:w-40">
          <Image
            src={session.inputImageUrl}
            alt="Ảnh phòng đã phân tích"
            fill
            unoptimized
            className="object-cover"
          />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              Phong cách {session.style}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Điểm phòng: {session.aiAnalysis.score}/10
            </span>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">
                Tổng combo:{" "}
                <strong className="text-stone-900">
                  {formatVND(session.totalEstimatedPrice)}
                </strong>
              </span>
              <span className="text-xs text-stone-500">
                Ngân sách: {formatVND(session.budget)}
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${budgetPercent}%` }}
              />
            </div>

            <p className="text-xs text-emerald-700">
              Tiết kiệm được {formatVND(remainingBudget)} so với ngân sách tối đa
              ({budgetPercent}% ngân sách).
            </p>
          </div>
        </div>
      </div>

      {/* Room Assessment */}
      <section className="space-y-2">
        <h3 className="text-base font-semibold text-stone-900">
          Đánh giá hiện trạng từ AI
        </h3>
        <p className="rounded-xl bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">
          {session.aiAnalysis.roomAssessment}
        </p>
      </section>

      {/* Improvement Tips */}
      <section className="space-y-2.5">
        <h3 className="inline-flex items-center gap-1.5 text-base font-semibold text-stone-900">
          <Lightbulb className="h-4 w-4 text-amber-600" />
          Gợi ý bố trí &amp; cải tạo cụ thể
        </h3>
        <ol className="space-y-2">
          {session.aiAnalysis.improvementTips.map((tip, index) => (
            <li
              key={`${index}-${tip.slice(0, 20)}`}
              className="flex items-start gap-2.5 rounded-xl border border-stone-100 bg-amber-50/50 px-3.5 py-2.5 text-sm text-stone-700"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                {index + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Recommended Products Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-stone-900">
            Combo Decor đề xuất ({session.recommendedProducts.length} món)
          </h3>
          <span className="text-sm font-bold text-amber-700">
            Tổng: {formatVND(session.totalEstimatedPrice)}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {session.recommendedProducts.map((product) => (
            <article
              key={product.productId}
              className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-sm"
            >
              <div className="relative h-40 w-full bg-stone-100">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                />
                <div className="absolute top-2 left-2 flex gap-1.5">
                  <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-medium text-stone-800 backdrop-blur-xs">
                    {product.category}
                  </span>
                  <span className="rounded-md bg-stone-900/85 px-2 py-0.5 text-[11px] font-medium text-white">
                    {product.style}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h4 className="line-clamp-2 text-sm font-semibold text-stone-900">
                  {product.name}
                </h4>
                <p className="mt-1 text-sm font-bold text-amber-700">
                  {formatVND(product.price)}
                </p>
                <p className="mt-2.5 flex-1 rounded-lg bg-stone-50 p-2.5 text-xs leading-relaxed text-stone-600">
                  {product.reason}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Add All Combo Button */}
      <div className="border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={handleAddAllToCart}
          disabled={session.recommendedProducts.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" />
          Thêm tất cả combo vào giỏ hàng ({formatVND(session.totalEstimatedPrice)})
        </button>

        {addedBanner && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{addedBanner}</span>
          </div>
        )}
      </div>
    </div>
  );
}
