"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { formatVND } from "@/lib/format";
import {
  PRODUCT_CATEGORY_OPTIONS,
  PRODUCT_STYLE_OPTIONS,
  type ProductDTO,
} from "@/types/store";

type AttributeValueType = "string" | "number" | "boolean";

interface AttributeRow {
  rowId: string;
  key: string;
  type: AttributeValueType;
  value: string;
}

const DEFAULT_SAMPLE_IMAGE =
  "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80";

function createRowId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function attributesToRows(
  attributes: Record<string, string | number | boolean>
): AttributeRow[] {
  return Object.entries(attributes || {}).map(([key, val]) => {
    if (typeof val === "boolean") {
      return {
        rowId: createRowId(),
        key,
        type: "boolean",
        value: val ? "true" : "false",
      };
    }
    if (typeof val === "number") {
      return {
        rowId: createRowId(),
        key,
        type: "number",
        value: String(val),
      };
    }
    return {
      rowId: createRowId(),
      key,
      type: "string",
      value: String(val),
    };
  });
}

function rowsToAttributes(
  rows: AttributeRow[]
): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key) continue;

    if (row.type === "boolean") {
      result[key] = row.value === "true";
    } else if (row.type === "number") {
      const parsed = Number(row.value);
      if (Number.isFinite(parsed)) {
        result[key] = parsed;
      }
    } else if (row.value.trim() !== "") {
      result[key] = row.value.trim();
    }
  }
  return result;
}

export default function ProductsTab() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);

  const [name, setName] = useState<string>("");
  const [category, setCategory] = useState<string>(PRODUCT_CATEGORY_OPTIONS[0]);
  const [style, setStyle] = useState<string>(PRODUCT_STYLE_OPTIONS[0]);
  const [price, setPrice] = useState<string>("350000");
  const [stock, setStock] = useState<string>("15");
  const [imageUrl, setImageUrl] = useState<string>(DEFAULT_SAMPLE_IMAGE);
  const [description, setDescription] = useState<string>("");
  const [attributeRows, setAttributeRows] = useState<AttributeRow[]>([]);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (categoryFilter !== "ALL") params.set("category", categoryFilter);
    if (search.trim()) params.set("search", search.trim());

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
      setError("Lỗi kết nối khi tải danh sách sản phẩm.");
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, search]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  function openCreateModal() {
    setEditingProduct(null);
    setName("");
    setCategory(PRODUCT_CATEGORY_OPTIONS[0]);
    setStyle(PRODUCT_STYLE_OPTIONS[0]);
    setPrice("350000");
    setStock("15");
    setImageUrl(DEFAULT_SAMPLE_IMAGE);
    setDescription("");
    setAttributeRows([
      { rowId: createRowId(), key: "chatLieu", type: "string", value: "" },
    ]);
    setFormError("");
    setIsModalOpen(true);
  }

  function openEditModal(product: ProductDTO) {
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category);
    setStyle(product.style);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setImageUrl(product.imageUrl);
    setDescription(product.description || "");
    setAttributeRows(attributesToRows(product.attributes));
    setFormError("");
    setIsModalOpen(true);
  }

  function addAttributeRow() {
    setAttributeRows((prev) => [
      ...prev,
      { rowId: createRowId(), key: "", type: "string", value: "" },
    ]);
  }

  function updateAttributeRow(
    rowId: string,
    patch: Partial<Omit<AttributeRow, "rowId">>
  ) {
    setAttributeRows((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        const updated = { ...row, ...patch };
        if (patch.type === "boolean" && updated.value !== "true" && updated.value !== "false") {
          updated.value = "true";
        }
        return updated;
      })
    );
  }

  function removeAttributeRow(rowId: string) {
    setAttributeRows((prev) => prev.filter((row) => row.rowId !== rowId));
  }

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setIsSaving(true);

    const payload = {
      name: name.trim(),
      category,
      style,
      price: Number(price),
      stock: Number(stock),
      imageUrl: imageUrl.trim(),
      description: description.trim(),
      attributes: rowsToAttributes(attributeRows),
    };

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct._id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        product?: ProductDTO;
        error?: string;
      };

      if (!response.ok || !data.product) {
        setFormError(data.error || "Không thể lưu sản phẩm.");
        return;
      }

      setIsModalOpen(false);
      await fetchProducts();
    } catch {
      setFormError("Lỗi kết nối máy chủ khi lưu sản phẩm.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProduct(id: string) {
    setDeletingId(id);
    setError("");
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Không thể xóa sản phẩm.");
        return;
      }
      setConfirmDeleteId(null);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch {
      setError("Lỗi kết nối khi xóa sản phẩm.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên sản phẩm..."
              className="w-full rounded-xl border border-stone-200 py-2 pr-3 pl-9 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Lọc theo danh mục"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 focus:border-stone-900 focus:outline-none"
          >
            <option value="ALL">Tất cả danh mục</option>
            {PRODUCT_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Product Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-stone-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Không có sản phẩm nào khớp bộ lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                  <th className="px-4 py-3 font-semibold">Sản phẩm</th>
                  <th className="px-4 py-3 font-semibold">Danh mục / Style</th>
                  <th className="px-4 py-3 font-semibold">Giá bán</th>
                  <th className="px-4 py-3 font-semibold">Tồn kho</th>
                  <th className="px-4 py-3 font-semibold">Attributes</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((product) => {
                  const attrCount = Object.keys(
                    product.attributes || {}
                  ).length;
                  const isConfirming = confirmDeleteId === product._id;

                  return (
                    <tr key={product._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <span className="max-w-xs font-semibold text-stone-900">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-800">
                            {product.category}
                          </span>
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                            {product.style}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-amber-700">
                        {formatVND(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                            product.stock > 0
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600">
                        {attrCount} thuộc tính
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === product._id}
                              onClick={() =>
                                void handleDeleteProduct(product._id)
                              }
                              className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              {deletingId === product._id ? "Đang xóa..." : "Xác nhận"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`Sửa ${product.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product._id)}
                              aria-label={`Xóa ${product.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Xóa
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h3 className="text-lg font-bold text-stone-900">
                {editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm decor mới"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Tên sản phẩm *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Danh mục *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  >
                    {PRODUCT_CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Phong cách *
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  >
                    {PRODUCT_STYLE_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Giá bán (VND) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Tồn kho *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Link ảnh sản phẩm (imageUrl) *
                </label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                />
              </div>

              {/* Dynamic Polymorphic Attributes Editor */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-stone-800">
                      Thuộc tính động (Polymorphic Attributes)
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      Mỗi danh mục có thể lưu các cặp key-value khác nhau vào
                      trường <code>attributes</code>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addAttributeRow}
                    className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-stone-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Thêm thuộc tính
                  </button>
                </div>

                {attributeRows.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    Chưa có thuộc tính nào. Bấm &ldquo;Thêm thuộc tính&rdquo; để
                    bổ sung.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {attributeRows.map((row) => (
                      <div
                        key={row.rowId}
                        className="grid grid-cols-12 items-center gap-2"
                      >
                        <input
                          type="text"
                          value={row.key}
                          onChange={(e) =>
                            updateAttributeRow(row.rowId, {
                              key: e.target.value,
                            })
                          }
                          placeholder="Tên key (VD: congSuat)"
                          className="col-span-4 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs focus:border-stone-900 focus:outline-none"
                        />

                        <select
                          value={row.type}
                          onChange={(e) =>
                            updateAttributeRow(row.rowId, {
                              type: e.target.value as AttributeValueType,
                            })
                          }
                          aria-label="Kiểu giá trị thuộc tính"
                          className="col-span-3 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs focus:border-stone-900 focus:outline-none"
                        >
                          <option value="string">Chữ</option>
                          <option value="number">Số</option>
                          <option value="boolean">Có/Không</option>
                        </select>

                        {row.type === "boolean" ? (
                          <select
                            value={row.value}
                            onChange={(e) =>
                              updateAttributeRow(row.rowId, {
                                value: e.target.value,
                              })
                            }
                            aria-label="Giá trị boolean"
                            className="col-span-4 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs focus:border-stone-900 focus:outline-none"
                          >
                            <option value="true">Có (true)</option>
                            <option value="false">Không (false)</option>
                          </select>
                        ) : (
                          <input
                            type={row.type === "number" ? "number" : "text"}
                            value={row.value}
                            onChange={(e) =>
                              updateAttributeRow(row.rowId, {
                                value: e.target.value,
                              })
                            }
                            placeholder="Giá trị"
                            className="col-span-4 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs focus:border-stone-900 focus:outline-none"
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => removeAttributeRow(row.rowId)}
                          aria-label="Xóa thuộc tính"
                          className="col-span-1 flex justify-center rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingProduct ? "Lưu thay đổi" : "Tạo sản phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
