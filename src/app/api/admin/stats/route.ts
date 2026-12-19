import { NextRequest, NextResponse } from "next/server";
import type { Types } from "mongoose";
import { requireAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import AISession from "@/models/AISession";
import Order from "@/models/Order";
import Product from "@/models/Product";
import type { AdminStatsDTO } from "@/types/admin";
import type { OrderStatusDTO } from "@/types/store";

interface RevenueAggRow {
  _id: OrderStatusDTO;
  orderCount: number;
  totalRevenue: number;
}

interface TopProductAggRow {
  _id: Types.ObjectId;
  name: string;
  imageUrl: string;
  totalQuantitySold: number;
  totalRevenue: number;
  orderAppearances: number;
}

interface PopularStyleAggRow {
  _id: string;
  sessionCount: number;
  avgBudget: number;
  avgEstimatedPrice: number;
  avgScore: number;
}

interface InventoryAggRow {
  _id: string;
  productCount: number;
  totalStock: number;
  avgPrice: number;
}

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  try {
    await connectDB();

    const [
      revenueAgg,
      topProductsAgg,
      popularStylesAgg,
      inventoryAgg,
    ] = await Promise.all([
      Order.aggregate<RevenueAggRow>([
        {
          $group: {
            _id: "$status",
            orderCount: { $sum: 1 },
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { totalRevenue: -1 } },
      ]),
      Order.aggregate<TopProductAggRow>([
        { $match: { status: { $ne: "CANCELLED" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            imageUrl: { $first: "$items.imageUrl" },
            totalQuantitySold: { $sum: "$items.quantity" },
            totalRevenue: {
              $sum: { $multiply: ["$items.price", "$items.quantity"] },
            },
            orderAppearances: { $sum: 1 },
          },
        },
        { $sort: { totalQuantitySold: -1, totalRevenue: -1 } },
        { $limit: 5 },
      ]),
      AISession.aggregate<PopularStyleAggRow>([
        {
          $group: {
            _id: "$style",
            sessionCount: { $sum: 1 },
            avgBudget: { $avg: "$budget" },
            avgEstimatedPrice: { $avg: "$totalEstimatedPrice" },
            avgScore: { $avg: "$aiAnalysis.score" },
          },
        },
        { $sort: { sessionCount: -1 } },
      ]),
      Product.aggregate<InventoryAggRow>([
        {
          $group: {
            _id: "$category",
            productCount: { $sum: 1 },
            totalStock: { $sum: "$stock" },
            avgPrice: { $avg: "$price" },
          },
        },
        { $sort: { productCount: -1 } },
      ]),
    ]);

    const revenueByStatus = revenueAgg.map((row) => ({
      status: row._id,
      orderCount: row.orderCount,
      totalRevenue: row.totalRevenue,
    }));

    const topSellingProducts = topProductsAgg.map((row) => ({
      productId: String(row._id),
      name: row.name,
      imageUrl: row.imageUrl,
      totalQuantitySold: row.totalQuantitySold,
      totalRevenue: row.totalRevenue,
      orderAppearances: row.orderAppearances,
    }));

    const popularAIStyles = popularStylesAgg.map((row) => ({
      style: row._id || "Khác",
      sessionCount: row.sessionCount,
      avgBudget: Math.round(row.avgBudget ?? 0),
      avgEstimatedPrice: Math.round(row.avgEstimatedPrice ?? 0),
      avgScore: Number((row.avgScore ?? 0).toFixed(1)),
    }));

    const inventoryByCategory = inventoryAgg.map((row) => ({
      category: row._id || "Khác",
      productCount: row.productCount,
      totalStock: row.totalStock,
      avgPrice: Math.round(row.avgPrice ?? 0),
    }));

    const totalOrders = revenueByStatus.reduce(
      (sum, row) => sum + row.orderCount,
      0
    );
    const pendingOrders =
      revenueByStatus.find((row) => row.status === "PENDING")?.orderCount ?? 0;
    const grossRevenue = revenueByStatus
      .filter((row) => row.status !== "CANCELLED")
      .reduce((sum, row) => sum + row.totalRevenue, 0);
    const completedRevenue =
      revenueByStatus.find((row) => row.status === "COMPLETED")?.totalRevenue ??
      0;
    const totalAISessions = popularAIStyles.reduce(
      (sum, row) => sum + row.sessionCount,
      0
    );
    const totalProducts = inventoryByCategory.reduce(
      (sum, row) => sum + row.productCount,
      0
    );

    const stats: AdminStatsDTO = {
      summary: {
        totalOrders,
        pendingOrders,
        grossRevenue,
        completedRevenue,
        totalAISessions,
        totalProducts,
      },
      revenueByStatus,
      topSellingProducts,
      popularAIStyles,
      inventoryByCategory,
    };

    return NextResponse.json({ stats }, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/admin/stats:", error);
    return NextResponse.json(
      { error: "Không thể tổng hợp số liệu thống kê từ MongoDB." },
      { status: 500 }
    );
  }
}
