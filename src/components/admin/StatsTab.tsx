"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  BarChart3,
  Database,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { formatVND } from "@/lib/format";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  type AdminStatsDTO,
} from "@/types/admin";

export default function StatsTab() {
  const [stats, setStats] = useState<AdminStatsDTO | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/stats");
      const data = (await response.json()) as {
        stats?: AdminStatsDTO;
        error?: string;
      };
      if (!response.ok || !data.stats) {
        setError(data.error || "Không thể tải dữ liệu thống kê.");
        return;
      }
      setStats(data.stats);
    } catch {
      setError("Lỗi kết nối máy chủ khi tải thống kê.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void fetchStats()}
            className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const maxStatusRevenue = Math.max(
    1,
    ...stats.revenueByStatus.map((r) => r.totalRevenue)
  );
  const maxStyleSessions = Math.max(
    1,
    ...stats.popularAIStyles.map((s) => s.sessionCount)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-stone-900">
            Thống kê tổng hợp bằng MongoDB Aggregation Pipeline
          </h2>
          <p className="text-xs text-stone-500">
            Dữ liệu tính trực tiếp trên MongoDB Atlas thông qua{" "}
            <code>$match</code>, <code>$unwind</code>, <code>$group</code>,{" "}
            <code>$sort</code>, <code>$limit</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchStats()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Làm mới số liệu
        </button>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">
              Doanh thu dự kiến (trừ đơn hủy)
            </span>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {formatVND(stats.summary.grossRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">
              Doanh thu đã hoàn thành
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatVND(stats.summary.completedRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">
              Tổng số đơn hàng
            </span>
            <ShoppingBag className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {stats.summary.totalOrders}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Đang chờ xác nhận: {stats.summary.pendingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">
              Phiên AI tư vấn / Sản phẩm
            </span>
            <Sparkles className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {stats.summary.totalAISessions} phiên
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Kho đang quản lý: {stats.summary.totalProducts} sản phẩm
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue by Status */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <BarChart3 className="h-4 w-4 text-amber-600" />
            Doanh thu theo trạng thái đơn hàng
          </h3>
          {stats.revenueByStatus.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Chưa có đơn hàng nào trong hệ thống.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {stats.revenueByStatus.map((row) => {
                const widthPct = Math.max(
                  6,
                  Math.round((row.totalRevenue / maxStatusRevenue) * 100)
                );
                return (
                  <div key={row.status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 font-semibold ${
                            ORDER_STATUS_BADGE_CLASSES[row.status] ??
                            "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {ORDER_STATUS_LABELS[row.status] ?? row.status}
                        </span>
                        <span className="text-stone-500">
                          {row.orderCount} đơn
                        </span>
                      </div>
                      <span className="font-bold text-stone-900">
                        {formatVND(row.totalRevenue)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-stone-900"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Popular AI Styles */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Sparkles className="h-4 w-4 text-amber-600" />
            Phong cách AI được tư vấn nhiều nhất
          </h3>
          {stats.popularAIStyles.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Chưa có phiên tư vấn AI nào được ghi nhận.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {stats.popularAIStyles.map((item) => {
                const widthPct = Math.max(
                  8,
                  Math.round((item.sessionCount / maxStyleSessions) * 100)
                );
                return (
                  <div key={item.style} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-900">
                        {item.style}{" "}
                        <span className="font-normal text-stone-500">
                          (Điểm TB: {item.avgScore}/10)
                        </span>
                      </span>
                      <span className="font-bold text-amber-700">
                        {item.sessionCount} phiên
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-amber-600"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500">
                      Ngân sách TB: {formatVND(item.avgBudget)} · Combo TB:{" "}
                      {formatVND(item.avgEstimatedPrice)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Top 5 Selling Products & Category Inventory */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Top 5 sản phẩm bán chạy nhất ($unwind items)
          </h3>
          {stats.topSellingProducts.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Chưa có sản phẩm nào được bán (ngoài đơn đã hủy).
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {stats.topSellingProducts.map((product, index) => (
                <li
                  key={product.productId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        Đã bán {product.totalQuantitySold} món ·{" "}
                        {product.orderAppearances} đơn
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-amber-700">
                    {formatVND(product.totalRevenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Package className="h-4 w-4 text-stone-700" />
            Tồn kho theo danh mục sản phẩm
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 font-semibold">Danh mục</th>
                  <th className="py-2 text-right font-semibold">Số mẫu</th>
                  <th className="py-2 text-right font-semibold">Tổng tồn kho</th>
                  <th className="py-2 text-right font-semibold">Giá TB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.inventoryByCategory.map((cat) => (
                  <tr key={cat.category}>
                    <td className="py-2.5 font-semibold text-stone-900">
                      {cat.category}
                    </td>
                    <td className="py-2.5 text-right text-stone-700">
                      {cat.productCount}
                    </td>
                    <td className="py-2.5 text-right font-medium text-emerald-700">
                      {cat.totalStock}
                    </td>
                    <td className="py-2.5 text-right text-stone-700">
                      {formatVND(cat.avgPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <footer className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
        <Database className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          Các biểu đồ trên sử dụng trực tiếp{" "}
          <strong>MongoDB Aggregation Pipeline</strong> (<code>$match</code>,{" "}
          <code>$unwind</code> trên mảng embedded <code>orders.items</code>,{" "}
          <code>$group</code>, <code>$sort</code>, <code>$limit</code>) từ{" "}
          <code>GET /api/admin/stats</code>.
        </span>
      </footer>
    </div>
  );
}
