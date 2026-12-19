"use client";

import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatVND } from "@/lib/format";
import { ROOM_STYLES, type AISessionDTO } from "@/types/ai";

interface AIUploadFormProps {
  onResult: (session: AISessionDTO) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (value: boolean) => void;
}

const BUDGET_PRESETS = [
  { label: "500K", value: 500_000 },
  { label: "1 Triệu", value: 1_000_000 },
  { label: "2 Triệu", value: 2_000_000 },
  { label: "3 Triệu", value: 3_000_000 },
  { label: "5 Triệu", value: 5_000_000 },
];

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.78;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc file ảnh đã chọn."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () =>
        reject(new Error("File tải lên không phải ảnh hợp lệ."));
      img.onload = () => {
        const scale = Math.min(
          1,
          MAX_DIMENSION / Math.max(img.width, img.height)
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Trình duyệt không hỗ trợ nén ảnh Canvas."));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AIUploadForm({
  onResult,
  isAnalyzing,
  setIsAnalyzing,
}: AIUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [budget, setBudget] = useState<number>(2_000_000);
  const [style, setStyle] = useState<string>(ROOM_STYLES[0]);
  const [note, setNote] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function processFile(file: File) {
    setError("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.");
      return;
    }

    setIsCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageBase64(compressed);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể xử lý ảnh tải lên."
      );
    } finally {
      setIsCompressing(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function clearImage() {
    setImageBase64("");
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function runAnalysis() {
    setError("");

    if (!imageBase64) {
      setError("Vui lòng chọn hoặc kéo thả một ảnh căn phòng trước.");
      return;
    }

    if (!Number.isFinite(budget) || budget < 100_000) {
      setError("Ngân sách tối thiểu là 100.000 ₫.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          budget,
          style,
          note: note.trim(),
        }),
      });

      const payload = (await response.json()) as {
        session?: AISessionDTO;
        error?: string;
      };

      if (!response.ok || !payload.session) {
        setError(
          payload.error ||
            "Không thể phân tích phòng lúc này. Vui lòng thử lại."
        );
        return;
      }

      onResult(payload.session);
    } catch {
      setError(
        "Lỗi kết nối máy chủ khi gọi AI. Vui lòng kiểm tra mạng và thử lại."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAnalysis();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-stone-900">
          1. Tải ảnh &amp; Chọn ngân sách
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          Ảnh sẽ được nén tự động trên trình duyệt để AI phân tích nhanh hơn.
        </p>
      </div>

      {/* Upload Dropzone / Preview */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-stone-700">
          Ảnh không gian phòng <span className="text-rose-500">*</span>
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={isAnalyzing}
        />

        {imageBase64 ? (
          <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
            <div className="relative h-56 w-full">
              <Image
                src={imageBase64}
                alt="Ảnh căn phòng đã tải lên"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between border-t border-stone-200 bg-white px-3 py-2">
              <span className="truncate text-xs text-stone-600">
                {fileName || "Ảnh phòng đã chọn"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50"
                >
                  Đổi ảnh
                </button>
                <button
                  type="button"
                  onClick={clearImage}
                  disabled={isAnalyzing}
                  aria-label="Xóa ảnh"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => !isAnalyzing && fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isAnalyzing) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
              isDragging
                ? "border-amber-500 bg-amber-50"
                : "border-stone-300 bg-stone-50 hover:border-stone-400 hover:bg-stone-100/70"
            }`}
          >
            {isCompressing ? (
              <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
            ) : (
              <ImagePlus className="h-8 w-8 text-stone-400" />
            )}
            <p className="mt-2 text-sm font-medium text-stone-700">
              {isCompressing
                ? "Đang tối ưu kích thước ảnh..."
                : "Kéo thả ảnh phòng vào đây hoặc bấm để chọn"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Hỗ trợ JPG, PNG, WebP (góc chụp rộng sẽ cho kết quả tốt nhất)
            </p>
          </div>
        )}
      </div>

      {/* Budget Slider + Numeric Input */}
      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="budget-input"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700"
          >
            <Wallet className="h-4 w-4 text-amber-600" />
            Ngân sách tối đa
          </label>
          <span className="text-base font-bold text-amber-700">
            {formatVND(budget)}
          </span>
        </div>

        <input
          type="range"
          min={300_000}
          max={10_000_000}
          step={100_000}
          value={Math.min(10_000_000, Math.max(300_000, budget))}
          onChange={(e) => setBudget(Number(e.target.value))}
          disabled={isAnalyzing}
          className="h-2 w-full cursor-pointer accent-stone-900"
        />

        <div className="flex flex-wrap gap-1.5">
          {BUDGET_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              disabled={isAnalyzing}
              onClick={() => setBudget(preset.value)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                budget === preset.value
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <input
          id="budget-input"
          type="number"
          min={0}
          step={50_000}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value) || 0)}
          disabled={isAnalyzing}
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          placeholder="Nhập ngân sách (VND)"
        />

        {budget > 0 && budget < 150_000 && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Gợi ý: Sản phẩm rẻ nhất từ 120.000 ₫ — nên nhập từ 500.000 ₫ trở
            lên để AI phối combo đa dạng hơn.
          </p>
        )}
      </div>

      {/* Style Selector */}
      <div className="mt-5 space-y-2">
        <label className="block text-sm font-medium text-stone-700">
          Phong cách cải tạo
        </label>
        <div className="flex flex-wrap gap-2">
          {ROOM_STYLES.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isAnalyzing}
              onClick={() => setStyle(item)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                style === item
                  ? "border-amber-600 bg-amber-600 text-white shadow-xs"
                  : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Note */}
      <div className="mt-5 space-y-2">
        <label
          htmlFor="room-note"
          className="block text-sm font-medium text-stone-700"
        >
          Ghi chú thêm (tùy chọn)
        </label>
        <textarea
          id="room-note"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={isAnalyzing}
          placeholder="VD: Phòng trọ 18m2 thiếu ánh sáng tự nhiên, thích tông gỗ ấm và cây xanh..."
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
        />
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          {imageBase64 && !isAnalyzing && (
            <button
              type="button"
              onClick={() => void runAnalysis()}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3 w-3" />
              Thử lại
            </button>
          )}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isAnalyzing || isCompressing}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            AI đang phân tích ảnh &amp; phối combo...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Phân tích phòng &amp; Gợi ý Combo
          </>
        )}
      </button>
    </form>
  );
}
