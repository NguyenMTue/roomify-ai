"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { OrderDTO, PaymentMethodDTO } from "@/types/store";

const BANK_ID = "MB";
const ACCOUNT_NO = "0000123456789";
const ACCOUNT_NAME = "ROOMIFY AI";

function buildVietQrUrl(amount: number, memo: string): string {
  const encodedMemo = encodeURIComponent(memo);
  const encodedName = encodeURIComponent(ACCOUNT_NAME);
  return `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.png?amount=${Math.round(amount)}&addInfo=${encodedMemo}&accountName=${encodedName}`;
}

export default function CheckoutPage() {
  const { items, isHydrated, totalAmount, clearCart } = useCart();

  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodDTO>("COD");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [createdOrder, setCreatedOrder] = useState<OrderDTO | null>(null);
  const [qrFailed, setQrFailed] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  async function handleCopyOrderCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError("Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerInfo: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            note: note.trim(),
          },
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          paymentMethod,
        }),
      });

      const data = (await response.json()) as {
        order?: OrderDTO;
        error?: string;
      };

      if (!response.ok || !data.order) {
        setError(
          data.error || "Không thể đặt hàng lúc này. Vui lòng thử lại."
        );
        return;
      }

      setCreatedOrder(data.order);
      clearCart();
    } catch {
      setError("Lỗi kết nối máy chủ khi gửi đơn hàng.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdOrder) {
    const finalQrUrl = buildVietQrUrl(
      createdOrder.totalAmount,
      `ROOMIFY ${createdOrder.orderCode}`
    );

    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-stone-900">
              Đặt hàng thành công!
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Cảm ơn <strong>{createdOrder.customerInfo.fullName}</strong>. Đơn
              hàng của bạn đã được ghi nhận vào hệ thống MongoDB.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2">
              <span className="text-xs text-stone-500">Mã đơn hàng:</span>
              <span className="font-mono text-sm font-bold text-stone-900">
                {createdOrder.orderCode}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyOrderCode(createdOrder.orderCode)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Sao chép
                  </>
                )}
              </button>
            </div>
          </div>

          {createdOrder.paymentMethod === "VIETQR" && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <QrCode className="h-4 w-4 text-amber-600" />
                Thông tin chuyển khoản VietQR
              </h2>
              <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
                <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-white">
                  {qrFailed ? (
                    <div className="flex h-full flex-col items-center justify-center p-3 text-center text-xs text-stone-500">
                      <QrCode className="mb-1 h-8 w-8 text-stone-400" />
                      Chuyển khoản thủ công theo thông tin bên cạnh.
                    </div>
                  ) : (
                    <Image
                      src={finalQrUrl}
                      alt="Mã thanh toán VietQR"
                      fill
                      unoptimized
                      onError={() => setQrFailed(true)}
                      className="object-contain p-1"
                    />
                  )}
                </div>
                <div className="space-y-1.5 text-sm text-stone-700">
                  <p>
                    Ngân hàng: <strong>MB Bank</strong>
                  </p>
                  <p>
                    Số tài khoản: <strong className="font-mono">{ACCOUNT_NO}</strong>
                  </p>
                  <p>
                    Chủ tài khoản: <strong>{ACCOUNT_NAME}</strong>
                  </p>
                  <p>
                    Số tiền:{" "}
                    <strong className="text-amber-700">
                      {formatVND(createdOrder.totalAmount)}
                    </strong>
                  </p>
                  <p>
                    Nội dung CK:{" "}
                    <strong className="font-mono">
                      ROOMIFY {createdOrder.orderCode}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Ordered Items Snapshot */}
          <div className="mt-6 border-t border-stone-100 pt-5">
            <h2 className="text-sm font-bold text-stone-900">
              Chi tiết đơn hàng (Snapshot lúc đặt)
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Giao tới: {createdOrder.customerInfo.address} · SĐT:{" "}
              {createdOrder.customerInfo.phone}
            </p>
            <ul className="mt-3 divide-y divide-stone-100 text-sm">
              {createdOrder.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between py-2.5"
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
            <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3">
              <span className="font-semibold text-stone-900">Tổng cộng</span>
              <span className="text-lg font-bold text-amber-700">
                {formatVND(createdOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Tiếp tục mua sắm
            </Link>
            <Link
              href="/ai-design"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              Thiết kế thêm phòng khác
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-10 shadow-xs">
          <ShoppingBag className="mx-auto h-10 w-10 text-stone-400" />
          <h1 className="mt-3 text-xl font-bold text-stone-900">
            Chưa có sản phẩm nào để thanh toán
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Vui lòng thêm đồ decor vào giỏ hàng trước khi đặt mua.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/products"
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Xem cửa hàng
            </Link>
            <Link
              href="/ai-design"
              className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-semibold text-stone-700"
            >
              AI Tư vấn Phòng
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const previewMemo = `ROOMIFY ${phone.trim().replace(/\s+/g, "") || "DECOR"}`;
  const previewQrUrl = buildVietQrUrl(totalAmount, previewMemo);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="border-b border-stone-200 pb-5">
        <h1 className="text-2xl font-bold text-stone-900">Thanh toán đơn hàng</h1>
        <p className="mt-1 text-sm text-stone-500">
          Đặt hàng nhanh không cần đăng nhập — hỗ trợ COD hoặc chuyển khoản
          VietQR.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start"
      >
        {/* Left: Shipping + Payment */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-stone-900">
              1. Thông tin giao hàng
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-stone-700"
                >
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-stone-700"
                >
                  Số điện thoại <span className="text-rose-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0901234567"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-stone-700"
                >
                  Địa chỉ nhận hàng <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="orderNote"
                  className="block text-sm font-medium text-stone-700"
                >
                  Ghi chú giao hàng (tùy chọn)
                </label>
                <input
                  id="orderNote"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="VD: Giao giờ hành chính, gọi trước 15 phút"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-stone-900">
              2. Phương thức thanh toán
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === "COD"
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    Thanh toán khi nhận hàng (COD)
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Kiểm tra sản phẩm rồi thanh toán tiền mặt cho shipper.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQrFailed(false);
                  setPaymentMethod("VIETQR");
                }}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === "VIETQR"
                    ? "border-amber-600 bg-amber-50/50"
                    : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    Chuyển khoản VietQR
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Quét mã QR ngân hàng kèm số tiền và nội dung tự động.
                  </p>
                </div>
              </button>
            </div>

            {paymentMethod === "VIETQR" && (
              <div className="mt-4 flex flex-col items-center gap-4 rounded-xl border border-amber-200 bg-amber-50/40 p-4 sm:flex-row">
                <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-white">
                  {qrFailed ? (
                    <div className="flex h-full flex-col items-center justify-center p-3 text-center text-xs text-stone-500">
                      <QrCode className="mb-1 h-7 w-7 text-stone-400" />
                      Không tải được ảnh QR. Dùng thông tin bên cạnh.
                    </div>
                  ) : (
                    <Image
                      src={previewQrUrl}
                      alt="Xem trước mã VietQR"
                      fill
                      unoptimized
                      onError={() => setQrFailed(true)}
                      className="object-contain p-1"
                    />
                  )}
                </div>

                <div className="space-y-1 text-xs text-stone-700 sm:text-sm">
                  <p className="font-semibold text-stone-900">
                    Thông tin nhận chuyển khoản:
                  </p>
                  <p>
                    Ngân hàng: <strong>MB Bank</strong>
                  </p>
                  <p>
                    Số tài khoản: <strong className="font-mono">{ACCOUNT_NO}</strong>
                  </p>
                  <p>
                    Chủ TK: <strong>{ACCOUNT_NAME}</strong>
                  </p>
                  <p>
                    Số tiền:{" "}
                    <strong className="text-amber-700">
                      {formatVND(totalAmount)}
                    </strong>
                  </p>
                  <p>
                    Nội dung dự kiến:{" "}
                    <strong className="font-mono">{previewMemo}</strong>
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-lg font-bold text-stone-900">
            Sản phẩm trong đơn ({items.length})
          </h2>

          <ul className="mt-4 max-h-80 divide-y divide-stone-100 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      SL: {item.quantity} × {formatVND(item.price)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-stone-900">
                  {formatVND(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-stone-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-700">
                Tổng thanh toán
              </span>
              <span className="text-xl font-bold text-amber-700">
                {formatVND(totalAmount)}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang xử lý đơn hàng...
              </>
            ) : (
              `Xác nhận đặt hàng (${formatVND(totalAmount)})`
            )}
          </button>
        </aside>
      </form>
    </main>
  );
}
