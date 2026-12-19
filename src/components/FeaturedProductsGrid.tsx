"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

interface FeaturedProductsGridProps {
  products: ProductDTO[];
}

export default function FeaturedProductsGrid({
  products,
}: FeaturedProductsGridProps) {
  const { addItem } = useCart();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  function handleAdd(product: ProductDTO) {
    if (product.stock <= 0) return;
    addItem(
      {
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      },
      1
    );
    setAddedIds((prev) => ({ ...prev, [product._id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product._id]: false }));
    }, 1400);
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => {
        const justAdded = Boolean(addedIds[product._id]);
        return (
          <article
            key={product._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link
              href="/products"
              className="relative h-48 w-full overflow-hidden bg-stone-100"
            >
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 280px"
                className="object-cover"
              />
              <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-stone-800">
                  {product.category}
                </span>
                <span className="rounded-md bg-stone-900/85 px-2 py-0.5 text-[11px] font-medium text-white">
                  {product.style}
                </span>
              </div>
            </Link>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="line-clamp-2 text-sm font-semibold text-stone-900">
                  {product.name}
                </h3>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-amber-700">
                    {formatVND(product.price)}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">
                    Còn {product.stock}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAdd(product)}
                className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition ${
                  justAdded
                    ? "bg-emerald-600"
                    : "bg-stone-900 hover:bg-stone-800"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Đã thêm vào giỏ
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Thêm giỏ nhanh
                  </>
                )}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
