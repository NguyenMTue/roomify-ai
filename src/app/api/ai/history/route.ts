import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import AISession, { type IAISession } from "@/models/AISession";
import type { AISessionDTO } from "@/types/ai";

interface AISessionLean extends Omit<IAISession, "recommendedProducts"> {
  _id: Types.ObjectId;
  recommendedProducts: Array<{
    productId: Types.ObjectId;
    name: string;
    category: string;
    style: string;
    price: number;
    imageUrl: string;
    reason: string;
  }>;
  createdAt?: Date;
}

export async function GET(request: NextRequest) {
  const limitParam = request.nextUrl.searchParams.get("limit");
  const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : 6;
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(20, Math.max(1, parsedLimit))
    : 6;

  try {
    await connectDB();

    const docs = await AISession.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<AISessionLean[]>();

    const sessions: AISessionDTO[] = docs.map((doc) => ({
      _id: String(doc._id),
      inputImageUrl: doc.inputImageUrl,
      budget: doc.budget,
      style: doc.style,
      note: doc.note ?? "",
      aiAnalysis: {
        roomAssessment: doc.aiAnalysis.roomAssessment,
        score: doc.aiAnalysis.score,
        improvementTips: [...doc.aiAnalysis.improvementTips],
      },
      recommendedProducts: doc.recommendedProducts.map((item) => ({
        productId: String(item.productId),
        name: item.name,
        category: item.category,
        style: item.style,
        price: item.price,
        imageUrl: item.imageUrl,
        reason: item.reason,
      })),
      totalEstimatedPrice: doc.totalEstimatedPrice,
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    }));

    return NextResponse.json({ sessions }, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/ai/history:", error);
    return NextResponse.json(
      { error: "Không thể tải lịch sử tư vấn AI." },
      { status: 500 }
    );
  }
}
