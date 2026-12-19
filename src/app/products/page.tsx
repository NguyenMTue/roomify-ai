"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Eye,
  FilterX,
  Layers,
  Minus,
  PackageOpen,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import {
  ATTRIBUTE_LABELS,
  PRODUCT_CATEGORY_OPTIONS,
  PRODUCT_STYLE_OPTIONS,
  formatAttributeValue,
  type ProductDTO,
} from "@/types/store";

export default function ProductsPage() {
  const { addItem } = useCart();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [category, setCategory] = useState<string>("ALL");
  const [style, setStyle] = useState<string>("ALL");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sort, setSort] = useState<string>("newest");

  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (style !== "ALL") params.set("style", style);
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (sort) params.set("sort", sort);

    try {
      const response = await fetch(`/api/products?${params.toString()}`);
      const data = (await response.json()) as {
        products?: ProductDTO[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Không thể tải danh sách sản phẩm.");
        return;
      }
      setProducts(data.products ?? []);
    } catch {
      setError("Lỗi kết nối máy chủ khi tải sản phẩm.");
    } finally {
      setIsLoading(false);
    }
  }, [category, style, debouncedSearch, minPrice, maxPrice, sort]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!selectedProduct) return;
    setModalQty(1);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedProduct(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProduct]);

  const hasActiveFilters = useMemo(
    () =>
      category !== "ALL" ||
      style !== "ALL" ||
      searchInput.trim() !== "" ||
      minPrice.trim() !== "" ||
      maxPrice.trim() !== "" ||
      sort !== "newest",
    [category, style, searchInput, minPrice, maxPrice, sort]
  );

  function resetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setCategory("ALL");
    setStyle("ALL");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
  }

  function handleQuickAdd(product: ProductDTO, quantity = 1) {
    if (product.stock <= 0) return;
    addItem(
      {
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      },
      quantity
    );
    setAddedIds((prev) => ({ ...prev, [product._id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product._id]: false }));
    }, 1400);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Cửa hàng Decor Roomify
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Lọc theo danh mục, phong cách, tầm giá và xem thông số động
            (Polymorphic Attributes) của từng sản phẩm.
          </p>
        </div>

        {!isLoading && (
          <span className="rounded-full bg-stone-100 px-3.5 py-1 text-xs font-semibold text-stone-700">
            Hiển thị {products.length} sản phẩm
          </span>
        )}
      </div>

      {/* Filter Bar */}
      <section className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm đèn, thảm, tranh, gương..."
              className="w-full rounded-xl border border-stone-200 py-2 pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </div>

          {/* Min & Max Price */}
          <div className="grid grid-cols-2 gap-2 md:col-span-4">
            <input
              type="number"
              min={0}
              step={50000}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Giá từ (₫)"
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              step={50000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Giá đến (₫)"
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </div>

          {/* Sort + Reset */}
          <div className="flex items-center gap-2 md:col-span-4">
            <div className="relative flex-1">
              <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sắp xếp sản phẩm"
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pr-3 pl-9 text-sm text-stone-800 focus:border-stone-900 focus:outline-none"
              >
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                <FilterX className="h-4 w-4" />
                Xóa lọc
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-stone-500">
            Danh mục:
          </span>
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              category === "ALL"
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            Tất cả
          </button>
          {PRODUCT_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                category === cat
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Style Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-stone-500">
            Phong cách:
          </span>
          <button
            type="button"
            onClick={() => setStyle("ALL")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              style === "ALL"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            Tất cả
          </button>
          {PRODUCT_STYLE_OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStyle(item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                style === item
                  ? "border-amber-600 bg-amber-600 text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Product Grid */}
      {isLoading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <PackageOpen className="h-10 w-10 text-stone-400" />
          <h2 className="mt-3 text-base font-semibold text-stone-900">
            Không tìm thấy sản phẩm phù hợp
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Thử nới rộng khoảng giá hoặc xóa bộ lọc hiện tại.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const attrEntries = Object.entries(product.attributes || {}).slice(
              0,
              2
            );
            const isOutOfStock = product.stock <= 0;
            const justAdded = Boolean(addedIds[product._id]);

            return (
              <article
                key={product._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:shadow-md"
              >
                <div className="relative h-48 w-full bg-stone-100">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 300px"
                    className="object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-stone-800">
                      {product.category}
                    </span>
                    <span className="rounded-md bg-stone-900/85 px-2 py-0.5 text-[11px] font-medium text-white">
                      {product.style}
                    </span>
                  </div>
                  <span
                    className={`absolute right-2.5 bottom-2.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      isOutOfStock
                        ? "bg-rose-600 text-white"
                        : "bg-emerald-600/90 text-white"
                    }`}
                  >
                    {isOutOfStock ? "Hết hàng" : `Còn ${product.stock}`}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="line-clamp-2 text-sm font-semibold text-stone-900">
                    {product.name}
                  </h2>

                  <p className="mt-1.5 text-base font-bold text-amber-700">
                    {formatVND(product.price)}
                  </p>

                  {attrEntries.length > 0 && (
                    <div className="mt-2.5 space-y-1 rounded-xl bg-stone-50 p-2.5 text-xs text-stone-600">
                      {attrEntries.map(([key, val]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate text-stone-500">
                            {ATTRIBUTE_LABELS[key] ?? key}:
                          </span>
                          <span className="truncate font-medium text-stone-800">
                            {formatAttributeValue(key, val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Chi tiết
                    </button>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleQuickAdd(product, 1)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-stone-300 ${
                        justAdded
                          ? "bg-emerald-600"
                          : "bg-stone-900 hover:bg-stone-800"
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Đã thêm
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Thêm giỏ
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                  {selectedProduct.category}
                </span>
                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {selectedProduct.style}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Đóng chi tiết sản phẩm"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-6 sm:grid-cols-12">
              <div className="relative h-64 overflow-hidden rounded-xl bg-stone-100 sm:col-span-5 sm:h-full sm:min-h-[260px]">
                <Image
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-between space-y-4 sm:col-span-7">
                <div>
                  <h2
                    id="product-modal-title"
                    className="text-xl font-bold text-stone-900"
                  >
                    {selectedProduct.name}
                  </h2>
                  <p className="mt-2 text-2xl font-bold text-amber-700">
                    {formatVND(selectedProduct.price)}
                  </p>
                  <p className="mt-1 text-xs font-medium text-stone-500">
                    Tình trạng:{" "}
                    {selectedProduct.stock > 0
                      ? `Còn ${selectedProduct.stock} sản phẩm`
                      : "Tạm hết hàng"}
                  </p>

                  {selectedProduct.description && (
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      {selectedProduct.description}
                    </p>
                  )}
                </div>

                {/* Polymorphic Attributes Table */}
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-700">
                    <Layers className="h-3.5 w-3.5 text-amber-600" />
                    Thông số chi tiết (Polymorphic Attributes)
                  </h3>
                  {Object.keys(selectedProduct.attributes || {}).length === 0 ? (
                    <p className="mt-2 text-xs text-stone-500">
                      Chưa có thông số bổ sung.
                    </p>
                  ) : (
                    <dl className="mt-2.5 divide-y divide-stone-200/70 text-xs">
                      {Object.entries(selectedProduct.attributes).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-4 py-1.5"
                          >
                            <dt className="text-stone-500">
                              {ATTRIBUTE_LABELS[key] ?? key}
                            </dt>
                            <dd className="font-semibold text-stone-900">
                              {formatAttributeValue(key, value)}
                            </dd>
                          </div>
                        )
                      )}
                    </dl>
                  )}
                </div>

                {/* Quantity & Add to Cart */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="inline-flex items-center rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      disabled={selectedProduct.stock <= 0}
                      aria-label="Giảm số lượng"
                      className="p-2.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-semibold text-stone-900">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setModalQty((q) =>
                          Math.min(selectedProduct.stock, q + 1)
                        )
                      }
                      disabled={
                        selectedProduct.stock <= 0 ||
                        modalQty >= selectedProduct.stock
                      }
                      aria-label="Tăng số lượng"
                      className="p-2.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => {
                      handleQuickAdd(selectedProduct, modalQty);
                      setSelectedProduct(null);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-stone-300"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Thêm vào giỏ ({formatVND(selectedProduct.price * modalQty)})
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
