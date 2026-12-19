import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { serializeOrder } from "@/lib/serializers";
import Order, { ORDER_STATUSES, type OrderStatus } from "@/models/Order";
import Product from "@/models/Product";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateOrderBody {
  status?: unknown;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Mã đơn hàng không hợp lệ." },
      { status: 400 }
    );
  }

  let body: UpdateOrderBody;
  try {
    body = (await request.json()) as UpdateOrderBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật đơn hàng không phải JSON hợp lệ." },
      { status: 400 }
    );
  }

  const nextStatus =
    typeof body.status === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(body.status)
      ? (body.status as OrderStatus)
      : null;

  if (!nextStatus) {
    return NextResponse.json(
      { error: "Trạng thái đơn hàng không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const existing = await Order.findById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng." },
        { status: 404 }
      );
    }

    if (existing.status === "CANCELLED" && nextStatus !== "CANCELLED") {
      return NextResponse.json(
        { error: "Không thể mở lại đơn hàng đã hủy." },
        { status: 400 }
      );
    }

    if (existing.status !== "CANCELLED" && nextStatus === "CANCELLED") {
      for (const item of existing.items) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } }
        );
      }
    }

    existing.status = nextStatus;
    await existing.save();

    return NextResponse.json(
      { order: serializeOrder(existing) },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in PATCH /api/orders/[id]:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật trạng thái đơn hàng lúc này." },
      { status: 500 }
    );
  }
}
