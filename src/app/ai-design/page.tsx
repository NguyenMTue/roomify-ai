"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  History,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Wallet,
} from "lucide-react";
import AIResultView from "@/components/AIResultView";
import AIUploadForm from "@/components/AIUploadForm";
import { formatVND } from "@/lib/format";
import type { AISessionDTO } from "@/types/ai";

export default function AIDesignPage() {
  const resultSectionRef = useRef<HTMLDivElement | null>(null);
  const [activeSession, setActiveSession] = useState<AISessionDTO | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [history, setHistory] = useState<AISessionDTO[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string>("");

  const fetchHistory = useCallback(async () => {
    setHistoryError("");
    try {
      const response = await fetch("/api/ai/history?limit=6");
      const data = (await response.json()) as {
        sessions?: AISessionDTO[];
        error?: string;
      };
      if (!response.ok) {
        setHistoryError(data.error || "Không thể tải lịch sử tư vấn.");
        return;
      }
      setHistory(data.sessions ?? []);
    } catch {
      setHistoryError("Không thể kết nối máy chủ để tải lịch sử tư vấn.");
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  function handleAnalysisResult(session: AISessionDTO) {
    setActiveSession(session);
    void fetchHistory();
    resultSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleSelectHistory(session: AISessionDTO) {
    setActiveSession(session);
    resultSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="min-h-screen bg-[#faf9f6]">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Trang chủ
            </Link>
            <div>
              <h1 className="flex items-center gap-2 text-lg font-bold text-stone-900 sm:text-xl">
                <Sparkles className="h-5 w-5 text-amber-600" />
                Roomify AI Design Studio
              </h1>
              <p className="hidden text-xs text-stone-500 sm:block">
                Tải ảnh phòng để AI phân tích hiện trạng &amp; phối combo decor
                vừa khít ngân sách
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
            Gemini Vision + MongoDB
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Upload & Preferences */}
          <div className="lg:col-span-5">
            <AIUploadForm
              onResult={handleAnalysisResult}
              isAnalyzing={isAnalyzing}
              setIsAnalyzing={setIsAnalyzing}
            />
          </div>

          {/* Right Column: AI Results / Loading / Guide */}
          <div ref={resultSectionRef} className="lg:col-span-7">
            {isAnalyzing ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>
                <h2 className="mt-5 text-lg font-semibold text-stone-900">
                  Gemini Vision đang phân tích căn phòng của bạn...
                </h2>
                <p className="mt-2 max-w-md text-sm text-stone-500">
                  Hệ thống đang đánh giá ánh sáng, bố cục hiện tại và lọc các
                  món decor phù hợp trong kho MongoDB để tổng chi phí luôn nằm
                  gọn trong ngân sách.
                </p>
                <div className="mt-6 w-full max-w-sm space-y-2.5">
                  <div className="h-3 w-full animate-pulse rounded-full bg-stone-200" />
                  <div className="h-3 w-4/5 animate-pulse rounded-full bg-stone-200" />
                  <div className="h-3 w-3/5 animate-pulse rounded-full bg-stone-200" />
                </div>
              </div>
            ) : activeSession ? (
              <AIResultView session={activeSession} />
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
                <div className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Hướng dẫn sử dụng nhanh
                </div>
                <h2 className="mt-4 text-2xl font-bold text-stone-900">
                  Cải tạo căn phòng chỉ trong 3 bước
                </h2>
                <p className="mt-2 text-sm text-stone-600">
                  Mọi phiên tư vấn và combo sản phẩm đều được lưu snapshot trực
                  tiếp vào collection <code className="font-semibold">ai_sessions</code>{" "}
                  trên MongoDB Atlas.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-white">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-stone-900">
                      Bước 1: Chụp ảnh
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Tải lên ảnh góc phòng bạn muốn làm mới (phòng ngủ, phòng
                      trọ, góc làm việc...).
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white">
                      <Wallet className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-stone-900">
                      Bước 2: Chọn gu &amp; ví
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Chọn ngân sách tối đa và phong cách yêu thích như
                      Minimalist, Bắc Âu, Japandi...
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-stone-900">
                      Bước 3: Nhận Combo
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Xem nhận xét AI, gợi ý bố trí và thêm toàn bộ combo vào
                      giỏ hàng chỉ với 1 bấm.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent AI History */}
        <section className="mt-12 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-stone-900">
              <History className="h-5 w-5 text-amber-600" />
              Lịch sử tư vấn AI gần đây
            </h2>
            <span className="text-xs text-stone-500">
              Bấm vào một phiên để xem lại chi tiết
            </span>
          </div>

          {isLoadingHistory ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
                />
              ))}
            </div>
          ) : historyError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {historyError}
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
              Chưa có phiên tư vấn AI nào được lưu. Hãy tải ảnh phòng ở trên để
              tạo phiên đầu tiên!
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((session) => {
                const isSelected = activeSession?._id === session._id;
                return (
                  <button
                    key={session._id}
                    type="button"
                    onClick={() => handleSelectHistory(session)}
                    className={`flex gap-3.5 rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-amber-500 bg-amber-50/40 shadow-sm"
                        : "border-stone-200 bg-white hover:border-stone-300 hover:shadow-xs"
                    }`}
                  >
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                      <Image
                        src={session.inputImageUrl}
                        alt={`Phòng phong cách ${session.style}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-800">
                            {session.style}
                          </span>
                          <span className="text-xs font-semibold text-amber-700">
                            {session.aiAnalysis.score}/10
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-stone-900">
                          Combo: {formatVND(session.totalEstimatedPrice)}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          Ngân sách: {formatVND(session.budget)} ·{" "}
                          {session.recommendedProducts.length} món
                        </p>
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-[11px] text-stone-400">
                        <Clock className="h-3 w-3" />
                        <span>
                          {new Date(session.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
