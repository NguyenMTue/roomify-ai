import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { analyzeRoomWithGemini, parseBase64DataUrl } from "@/lib/gemini";
import { formatVND } from "@/lib/utils";
import AISession, { type IRecommendedProductSnapshot } from "@/models/AISession";
import Product from "@/models/Product";
import type { AISessionDTO } from "@/types/ai";

const MAX_IMAGE_DATA_URL_LENGTH = 6_000_000;
const MIN_BUDGET_VND = 100_000;

interface AnalyzeRequestBody {
  imageBase64?: unknown;
  budget?: unknown;
  style?: unknown;
  note?: unknown;
}

interface EligibleProductLean {
  _id: Types.ObjectId;
  name: string;
  category: string;
  price: number;
  style: string;
  imageUrl: string;
}

function getGeminiErrorResponse(error: unknown): {
  status: number;
  message: string;
} {
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  const lower = message.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota")
  ) {
    return {
      status: 429,
      message:
        "Hệ thống AI đang quá tải hoặc vượt hạn mức lượt gọi (quota). Vui lòng thử lại sau ít phút.",
    };
  }

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("401") ||
    lower.includes("403") ||
    lower.includes("gemini_api_key")
  ) {
    return {
      status: 500,
      message:
        "Cấu hình GEMINI_API_KEY không hợp lệ hoặc chưa được kích hoạt. Vui lòng kiểm tra lại .env.local.",
    };
  }

  return {
    status: 500,
    message:
      "Không thể phân tích ảnh phòng lúc này. Vui lòng thử lại với ảnh khác hoặc kiểm tra kết nối.",
  };
}

export async function POST(request: NextRequest) {
  let body: AnalyzeRequestBody;
  try {
    body = (await request.json()) as AnalyzeRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không phải JSON hợp lệ." },
      { status: 400 }
    );
  }

  const imageBase64 =
    typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
  const budget = Number(body.budget);
  const style = typeof body.style === "string" ? body.style.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";

  if (!imageBase64) {
    return NextResponse.json(
      { error: "Vui lòng tải lên ảnh căn phòng cần tư vấn." },
      { status: 400 }
    );
  }

  if (imageBase64.length > MAX_IMAGE_DATA_URL_LENGTH) {
    return NextResponse.json(
      {
        error:
          "Kích thước ảnh quá lớn (tối đa ~4.5MB). Vui lòng chọn ảnh nhẹ hơn.",
      },
      { status: 400 }
    );
  }

  try {
    parseBase64DataUrl(imageBase64);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Định dạng ảnh base64 không hợp lệ.",
      },
      { status: 400 }
    );
  }

  if (!Number.isFinite(budget) || budget < MIN_BUDGET_VND) {
    return NextResponse.json(
      {
        error: `Ngân sách tối thiểu là ${formatVND(MIN_BUDGET_VND)}. Vui lòng điều chỉnh ngân sách.`,
      },
      { status: 400 }
    );
  }

  if (!style) {
    return NextResponse.json(
      { error: "Vui lòng chọn phong cách thiết kế mong muốn." },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const eligibleProducts = await Product.find({
      stock: { $gt: 0 },
      price: { $lte: budget },
    })
      .select("_id name category price style imageUrl")
      .sort({ price: 1 })
      .lean<EligibleProductLean[]>();

    if (eligibleProducts.length === 0) {
      const cheapest = await Product.findOne({ stock: { $gt: 0 } })
        .sort({ price: 1 })
        .select("price")
        .lean<{ price: number } | null>();

      const minMsg = cheapest
        ? `Ngân sách quá thấp. Sản phẩm rẻ nhất hiện có giá ${formatVND(cheapest.price)}. Vui lòng tăng ngân sách để AI gợi ý combo phù hợp.`
        : "Hiện chưa có sản phẩm nào còn hàng trong kho để AI gợi ý.";

      return NextResponse.json({ error: minMsg }, { status: 400 });
    }

    const catalogForAI = eligibleProducts.map((product) => ({
      id: String(product._id),
      name: product.name,
      category: product.category,
      style: product.style,
      price: product.price,
    }));

    const aiResult = await analyzeRoomWithGemini({
      imageBase64,
      budget,
      style,
      note,
      catalog: catalogForAI,
    });

    // Deterministic guardrail: only keep valid catalog IDs and never exceed budget.
    const productMap = new Map<string, EligibleProductLean>(
      eligibleProducts.map((p) => [String(p._id), p])
    );

    const seenIds = new Set<string>();
    const recommendedProducts: IRecommendedProductSnapshot[] = [];
    let totalEstimatedPrice = 0;

    for (const picked of aiResult.selectedProducts) {
      if (seenIds.has(picked.productId)) continue;
      const product = productMap.get(picked.productId);
      if (!product) continue;

      if (totalEstimatedPrice + product.price > budget) {
        continue;
      }

      seenIds.add(picked.productId);
      totalEstimatedPrice += product.price;
      recommendedProducts.push({
        productId: product._id,
        name: product.name,
        category: product.category,
        style: product.style,
        price: product.price,
        imageUrl: product.imageUrl,
        reason: picked.reason,
      });
    }

    // Fallback if AI returned IDs outside budget/catalog: greedily pick up to 3 affordable items.
    if (recommendedProducts.length === 0) {
      const prioritized = [...eligibleProducts].sort((a, b) => {
        const aMatch = a.style.toLowerCase() === style.toLowerCase() ? 0 : 1;
        const bMatch = b.style.toLowerCase() === style.toLowerCase() ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        return a.price - b.price;
      });

      for (const product of prioritized) {
        if (recommendedProducts.length >= 3) break;
        if (totalEstimatedPrice + product.price > budget) continue;

        totalEstimatedPrice += product.price;
        recommendedProducts.push({
          productId: product._id,
          name: product.name,
          category: product.category,
          style: product.style,
          price: product.price,
          imageUrl: product.imageUrl,
          reason: `Phù hợp phong cách ${style} và tối ưu trong ngân sách ${formatVND(budget)}.`,
        });
      }
    }

    const created = await AISession.create({
      inputImageUrl: imageBase64,
      budget,
      style,
      note,
      aiAnalysis: {
        roomAssessment: aiResult.roomAssessment,
        score: aiResult.score,
        improvementTips: aiResult.improvementTips,
      },
      recommendedProducts,
      totalEstimatedPrice,
    });

    const session: AISessionDTO = {
      _id: String(created._id),
      inputImageUrl: created.inputImageUrl,
      budget: created.budget,
      style: created.style,
      note: created.note,
      aiAnalysis: {
        roomAssessment: created.aiAnalysis.roomAssessment,
        score: created.aiAnalysis.score,
        improvementTips: [...created.aiAnalysis.improvementTips],
      },
      recommendedProducts: created.recommendedProducts.map((item) => ({
        productId: String(item.productId),
        name: item.name,
        category: item.category,
        style: item.style,
        price: item.price,
        imageUrl: item.imageUrl,
        reason: item.reason,
      })),
      totalEstimatedPrice: created.totalEstimatedPrice,
      createdAt: created.createdAt
        ? created.createdAt.toISOString()
        : new Date().toISOString(),
    };

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/ai/analyze:", error);
    const { status, message } = getGeminiErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
