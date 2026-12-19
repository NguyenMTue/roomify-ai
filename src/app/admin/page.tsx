"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BarChart3,
  Loader2,
  Lock,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import OrdersTab from "@/components/admin/OrdersTab";
import ProductsTab from "@/components/admin/ProductsTab";
import StatsTab from "@/components/admin/StatsTab";

type AdminTabKey = "stats" | "products" | "orders";

interface AdminUser {
  email: string;
  name: string;
}

export default function AdminPage() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AdminTabKey>("stats");

  const [email, setEmail] = useState<string>("admin@roomify.ai");
  const [password, setPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth");
        const data = (await res.json()) as {
          authenticated?: boolean;
          admin?: AdminUser;
        };
        if (res.ok && data.authenticated && data.admin) {
          setAdmin(data.admin);
        }
      } catch {
        // Treat as unauthenticated on error
      } finally {
        setIsCheckingAuth(false);
      }
    }
    void checkAuth();
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        admin?: AdminUser;
        error?: string;
      };
      if (!res.ok || !data.authenticated || !data.admin) {
        setLoginError(data.error || "Đăng nhập thất bại.");
        return;
      }
      setAdmin(data.admin);
      setPassword("");
    } catch {
      setLoginError("Lỗi kết nối máy chủ khi đăng nhập.");
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      setAdmin(null);
    }
  }

  if (isCheckingAuth) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4">
        <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-stone-900">
              Đăng nhập Quản trị Roomify
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Truy cập thống kê MongoDB Aggregation, kho sản phẩm và đơn hàng.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-stone-700"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-stone-700"
              >
                Mật khẩu
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu Admin"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
            >
              {isLoggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Đăng nhập Admin
            </button>
          </form>

          <p className="mt-5 rounded-xl bg-stone-50 p-3 text-center text-[11px] text-stone-500">
            Tài khoản seed mặc định: <code>admin@roomify.ai</code> /{" "}
            <code>admin123</code> (cấu hình trong <code>.env.local</code>)
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-stone-900">
            <ShieldCheck className="h-6 w-6 text-amber-600" />
            Trang Quản trị Roomify AI
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Đang đăng nhập: <strong>{admin.email}</strong> ({admin.name})
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Đăng xuất
        </button>
      </div>

      {/* 3 Tab Switcher */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("stats")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "stats"
              ? "bg-stone-900 text-white"
              : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Thống kê (Dashboard)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "products"
              ? "bg-stone-900 text-white"
              : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
          }`}
        >
          <Package className="h-4 w-4" />
          Quản lý Sản phẩm
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "orders"
              ? "bg-stone-900 text-white"
              : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Quản lý Đơn hàng
        </button>
      </div>

      <div className="mt-6">
        {activeTab === "stats" && <StatsTab />}
        {activeTab === "products" && <ProductsTab />}
        {activeTab === "orders" && <OrdersTab />}
      </div>
    </main>
  );
}
