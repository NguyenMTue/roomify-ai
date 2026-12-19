import Link from "next/link";
import type { Types } from "mongoose";
import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Database,
  Layers,
  ShoppingBag,
  Sparkles,
  Wand2,
} from "lucide-react";
import FeaturedProductsGrid from "@/components/FeaturedProductsGrid";
import { connectDB } from "@/lib/mongodb";
import { serializeProduct } from "@/lib/serializers";
import Product, { type IProduct } from "@/models/Product";
import type { ProductDTO } from "@/types/store";

export const dynamic = "force-dynamic";

interface ProductLean extends IProduct {
  _id: Types.ObjectId;
}

const AI_STEPS = [
  {
    step: "01",
    title: "Chụp & tải ảnh căn phòng",
    detail: "Hỗ trợ nén ảnh tự động trên trình duyệt trước khi gửi AI.",
    icon: Camera,
  },
  {
    step: "02",
    title: "Gemini Vision phân tích & chọn đồ",
    detail:
      "Chấm điểm hiện trạng, gợi ý bố trí và nhặt combo decor luôn <= ngân sách.",
    icon: Wand2,
  },
  {
    step: "03",
    title: "Thêm cả combo & đặt hàng ngay",
    detail: "Thanh toán COD hoặc VietQR không cần tạo tài khoản phức tạp.",
    icon: CheckCircle2,
  },
];

const NOSQL_HIGHLIGHTS = [
  {
    title: "Polymorphic Schema",
    description:
      "Collection products sử dụng trường attributes (Mixed) để lưu thuộc tính động theo từng loại đồ decor (công suất đèn, kích thước thảm, số tầng kệ...) thay vì tạo nhiều bảng phụ.",
    icon: Layers,
  },
  {
    title: "Embedded Documents",
    description:
      "Collection orders và ai_sessions nhúng trực tiếp snapshot sản phẩm (tên, giá lúc mua, ảnh) giúp giữ nguyên lịch sử giao dịch và tư vấn mà không cần join phức tạp.",
    icon: Database,
  },
  {
    title: "Aggregation Pipeline & Indexing",
    description:
      "Đánh compound index cho bộ lọc cửa hàng và chạy trực tiếp $match, $unwind, $group, $sort trên MongoDB Atlas để thống kê doanh thu & Top 5 bán chạy tại /admin.",
    icon: BarChart3,
  },
];

async function getFeaturedProducts(): Promise<ProductDTO[]> {
  try {
    await connectDB();
    const docs = await Product.find({ stock: { $gt: 0 } })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean<ProductLean[]>();

    return docs.map((doc) => serializeProduct(doc));
  } catch (error) {
    console.error("Failed to fetch featured products on homepage:", error);
    return [];
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <main className="bg-[#faf9f6]">
      {/* Hero Section */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-amber-50/60 via-[#faf9f6] to-[#faf9f6]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              Roomify AI · Tư vấn không gian &amp; Mua sắm Decor
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl sm:leading-tight">
              Biến hóa căn phòng từ{" "}
              <span className="text-amber-600">ảnh chụp thật</span> theo đúng
              ngân sách của bạn
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Chỉ cần tải lên ảnh phòng hiện tại, chọn phong cách yêu thích và
              mức ngân sách tối đa — AI sẽ đánh giá không gian, gợi ý cách sắp
              xếp và phối sẵn combo đồ decor từ kho MongoDB để bạn đặt mua trong
              một chạm.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/ai-design"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
              >
                <Sparkles className="h-4 w-4" />
                Thiết kế phòng bằng AI ngay
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-xs transition hover:bg-stone-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Khám phá Cửa hàng
              </Link>
            </div>
          </div>

          {/* 3-Step Visual Showcase Card */}
          <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Quy trình 3 bước
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-stone-900">
                  Từ ảnh thô đến Combo Decor
                </h2>
              </div>
              <span className="rounded-xl bg-stone-900 px-3 py-1 text-xs font-semibold text-white">
                5–10 giây
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {AI_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex items-start gap-3.5 rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        Bước {item.step}
                      </p>
                      <h3 className="text-sm font-semibold text-stone-900">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">
              Sản phẩm Decor nổi bật
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Những món đồ trang trí mới nhất sẵn sàng trong kho để AI phối
              combo cho căn phòng của bạn.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 hover:text-amber-800"
          >
            Xem tất cả
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {featuredProducts.length > 0 ? (
            <FeaturedProductsGrid products={featuredProducts} />
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-600">
              Chưa tải được danh sách sản phẩm nổi bật. Bạn vẫn có thể truy cập{" "}
              <Link
                href="/products"
                className="font-semibold text-amber-700 underline"
              >
                Cửa hàng Decor
              </Link>{" "}
              hoặc thử ngay{" "}
              <Link
                href="/ai-design"
                className="font-semibold text-amber-700 underline"
              >
                AI Thiết kế Phòng
              </Link>
              .
            </div>
          )}
        </div>
      </section>

      {/* NoSQL Architecture Highlights */}
      <section className="border-t border-stone-200 bg-white/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Điểm nhấn kỹ thuật NoSQL
            </p>
            <h2 className="mt-1 text-2xl font-bold text-stone-900">
              Kiến trúc MongoDB NoSQL cốt lõi
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Tối ưu mô hình dữ liệu bán cấu trúc cho AI và thương mại điện tử
              trên 4 collections: <code>products</code>,{" "}
              <code>ai_sessions</code>, <code>orders</code> và <code>users</code>.
            </p>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {NOSQL_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
