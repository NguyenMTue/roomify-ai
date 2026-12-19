import Link from "next/link";
import { ArrowRight, Database, Layers, PackageCheck, ShoppingBag, Sparkles } from "lucide-react";

const STAGE_FEATURES = [
  {
    title: "Polymorphic Schema",
    description:
      "Collection products lưu trường attributes linh hoạt theo từng danh mục decor (Đèn, Thảm, Kệ, Tranh, Cây cảnh...) kèm index tối ưu truy vấn.",
    icon: Layers,
  },
  {
    title: "Embedded Documents",
    description:
      "Collection ai_sessions và orders nhúng trực tiếp snapshot sản phẩm và phân tích AI để bảo toàn lịch sử giá và tư vấn.",
    icon: Database,
  },
  {
    title: "Sẵn sàng cho AI & E-Commerce",
    description:
      "Đã kích hoạt Gemini Vision phân tích ảnh phòng, gợi ý combo đúng ngân sách và lưu lịch sử tư vấn vào MongoDB.",
    icon: PackageCheck,
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-sm font-medium text-amber-800">
        <Sparkles className="h-4 w-4" />
        Roomify AI — Giai đoạn 3: Cửa hàng Decor, Giỏ hàng &amp; Đặt mua
      </div>

      <h1 className="mt-6 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
        Tư vấn &amp; Cải tạo Không gian Phòng bằng AI theo Ngân sách
      </h1>

      <p className="mt-4 max-w-2xl text-lg text-stone-600">
        Dự án MVP sử dụng Next.js App Router, Tailwind CSS và MongoDB (Mongoose)
        với 4 collection cốt lõi: <code className="font-semibold">products</code>,{" "}
        <code className="font-semibold">ai_sessions</code>,{" "}
        <code className="font-semibold">orders</code> và{" "}
        <code className="font-semibold">users</code>.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link
          href="/ai-design"
          className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
        >
          <Sparkles className="h-4 w-4" />
          Thử ngay AI Tư vấn Phòng
          <ArrowRight className="h-4 w-4" />
        </Link>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-xs transition hover:bg-stone-50"
        >
          <ShoppingBag className="h-4 w-4" />
          Khám phá Cửa hàng Decor
        </Link>
      </div>

      <section className="mt-12 grid gap-6 sm:grid-cols-3">
        {STAGE_FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-stone-900">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
