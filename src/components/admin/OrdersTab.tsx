"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { formatVND } from "@/lib/format";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
} from "@/types/admin";
import type { OrderDTO, OrderStatusDTO } from "@/types/store";

export default function OrdersTab() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);

    try {
      const response = await fetch(`/api/orders?${params.toString()}`);
      const data = (await response.json()) as {
        orders?: OrderDTO[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Không thể tải danh sách đơn hàng.");
        return;
      }
      setOrders(data.orders ?? []);
    } catch {
      setError("Lỗi kết nối máy chủ khi tải đơn hàng.");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  async function handleStatusChange(orderId: string, newStatus: OrderStatusDTO) {
    setUpdatingId(orderId);
    setError("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = (await response.json()) as {
        order?: OrderDTO;
        error?: string;
      };
      if (!response.ok || !data.order) {
        setError(data.error || "Không thể cập nhật trạng thái đơn hàng.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order! : o))
      );
    } catch {
      setError("Lỗi kết nối khi cập nhật trạng thái đơn hàng.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              statusFilter === "ALL"
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            Tất cả
          </button>
          {ORDER_STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                statusFilter === status
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {ORDER_STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Làm mới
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

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
          Chưa có đơn hàng nào ở trạng thái này.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isCancelled = order.status === "CANCELLED";
            const isSaving = updatingId === order._id;

            return (
              <article
                key={order._id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-stone-900">
                        {order.orderCode}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                          ORDER_STATUS_BADGE_CLASSES[order.status]
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Đặt lúc:{" "}
                      {new Date(order.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSaving && (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                    )}
                    <select
                      value={order.status}
                      disabled={isCancelled || isSaving}
                      onChange={(e) =>
                        void handleStatusChange(
                          order._id,
                          e.target.value as OrderStatusDTO
                        )
                      }
                      aria-label={`Trạng thái đơn ${order.orderCode}`}
                      className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 focus:border-stone-900 focus:outline-none disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500"
                    >
                      {ORDER_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-12">
                  <div className="space-y-1 text-xs text-stone-600 md:col-span-5">
                    <p className="font-semibold text-stone-900">
                      Khách hàng: {order.customerInfo.fullName}
                    </p>
                    <p>SĐT: {order.customerInfo.phone}</p>
                    <p>Địa chỉ: {order.customerInfo.address}</p>
                    {order.customerInfo.note && (
                      <p className="italic text-stone-500">
                        Ghi chú: {order.customerInfo.note}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-7">
                    <ul className="divide-y divide-stone-100 rounded-xl border border-stone-100 bg-stone-50/70 px-3 text-xs">
                      {order.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <span className="text-stone-700">
                            {item.name} × <strong>{item.quantity}</strong>
                          </span>
                          <span className="font-semibold text-stone-900">
                            {formatVND(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex justify-end text-sm font-bold text-amber-700">
                      Tổng đơn: {formatVND(order.totalAmount)}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
