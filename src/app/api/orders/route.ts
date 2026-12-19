import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import mongoose, { type FilterQuery, type Types } from "mongoose";
import { requireAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { serializeOrder } from "@/lib/serializers";
import Order, {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  type IOrder,
  type IOrderItemSnapshot,
  type OrderStatus,
  type PaymentMethod,
} from "@/models/Order";
import Product, { type IProduct } from "@/models/Product";
import type { OrderDTO } from "@/types/store";

interface OrderLean extends Omit<IOrder, "items"> {
  _id: Types.ObjectId;
  items: Array<{
    productId: Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }>;
}

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  const statusParam = request.nextUrl.searchParams.get("status")?.trim() || "";
  const filter: FilterQuery<IOrder> = {};

  if (
    statusParam &&
    statusParam !== "ALL" &&
    (ORDER_STATUSES as readonly string[]).includes(statusParam)
  ) {
    filter.status = statusParam as OrderStatus;
  }

  try {
    await connectDB();
    const docs = await Order.find(filter)
      .sort({ createdAt: -1 })
      .lean<OrderLean[]>();
    const orders: OrderDTO[] = docs.map((doc) => serializeOrder(doc));

    return NextResponse.json(
      { orders, total: orders.length },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET /api/orders:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách đơn hàng." },
      { status: 500 }
    );
  }
}

interface OrderRequestBody {
  customerInfo?: {
    fullName?: unknown;
    phone?: unknown;
    address?: unknown;
    note?: unknown;
  };
  items?: Array<{
    productId?: unknown;
    quantity?: unknown;
  }>;
  paymentMethod?: unknown;
}

interface ProductLean extends IProduct {
  _id: Types.ObjectId;
}

function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RMF-${y}${m}${d}-${suffix}`;
}

async function rollbackStock(
  decremented: Array<{ productId: Types.ObjectId; quantity: number }>
) {
  for (const entry of decremented) {
    try {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.quantity } }
      );
    } catch (rollbackError) {
      console.error("Failed to rollback product stock:", entry, rollbackError);
    }
  }
}

export async function POST(request: NextRequest) {
  let body: OrderRequestBody;
  try {
    body = (await request.json()) as OrderRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu đơn hàng không phải JSON hợp lệ." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.customerInfo?.fullName === "string"
      ? body.customerInfo.fullName.trim()
      : "";
  const phone =
    typeof body.customerInfo?.phone === "string"
      ? body.customerInfo.phone.trim()
      : "";
  const address =
    typeof body.customerInfo?.address === "string"
      ? body.customerInfo.address.trim()
      : "";
  const note =
    typeof body.customerInfo?.note === "string"
      ? body.customerInfo.note.trim()
      : "";

  const normalizedPhoneDigits = phone.replace(/[\s.-]/g, "");
  if (!fullName || normalizedPhoneDigits.length < 9 || !address) {
    return NextResponse.json(
      {
        error:
          "Vui lòng điền đầy đủ Họ tên, Số điện thoại (tối thiểu 9 chữ số) và Địa chỉ nhận hàng.",
      },
      { status: 400 }
    );
  }

  const paymentMethod =
    typeof body.paymentMethod === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(body.paymentMethod)
      ? (body.paymentMethod as PaymentMethod)
      : null;

  if (!paymentMethod) {
    return NextResponse.json(
      { error: "Phương thức thanh toán không hợp lệ (chỉ hỗ trợ COD hoặc VIETQR)." },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Giỏ hàng trống, không thể tạo đơn hàng." },
      { status: 400 }
    );
  }

  // Merge duplicate productIds and validate ObjectId + positive integer quantities
  const mergedQuantityMap = new Map<string, number>();
  for (const item of body.items) {
    const productId =
      typeof item?.productId === "string" ? item.productId.trim() : "";
    const quantity = Number(item?.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: "Mã sản phẩm trong giỏ hàng không hợp lệ." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { error: "Số lượng sản phẩm phải là số nguyên dương." },
        { status: 400 }
      );
    }

    mergedQuantityMap.set(
      productId,
      (mergedQuantityMap.get(productId) ?? 0) + quantity
    );
  }

  const requestedItems = Array.from(mergedQuantityMap.entries()).map(
    ([productId, quantity]) => ({ productId, quantity })
  );

  const decremented: Array<{ productId: Types.ObjectId; quantity: number }> = [];

  try {
    await connectDB();

    // Upfront existence & stock check for clear user-facing validation errors
    const productIds = requestedItems.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } })
      .select("_id name price stock imageUrl")
      .lean<ProductLean[]>();

    const productMap = new Map<string, ProductLean>(
      dbProducts.map((p) => [String(p._id), p])
    );

    for (const item of requestedItems) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Sản phẩm (${item.productId}) không còn tồn tại trong cửa hàng.` },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Sản phẩm "${product.name}" chỉ còn ${product.stock} món trong kho (bạn đặt ${item.quantity}).`,
          },
          { status: 400 }
        );
      }
    }

    // Atomic conditional decrement per item with compensating rollback on conflict
    const snapshotItems: IOrderItemSnapshot[] = [];
    let totalAmount = 0;

    for (const item of requestedItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      ).lean<ProductLean | null>();

      if (!updated) {
        await rollbackStock(decremented);
        const targetName =
          productMap.get(item.productId)?.name || item.productId;
        return NextResponse.json(
          {
            error: `Sản phẩm "${targetName}" vừa hết hàng hoặc không đủ tồn kho. Vui lòng cập nhật lại giỏ hàng.`,
          },
          { status: 400 }
        );
      }

      decremented.push({
        productId: updated._id,
        quantity: item.quantity,
      });

      totalAmount += updated.price * item.quantity;
      snapshotItems.push({
        productId: updated._id,
        name: updated.name,
        price: updated.price,
        quantity: item.quantity,
        imageUrl: updated.imageUrl,
      });
    }

    const created = await Order.create({
      orderCode: generateOrderCode(),
      customerInfo: {
        fullName,
        phone,
        address,
        note,
      },
      items: snapshotItems,
      totalAmount,
      status: "PENDING",
      paymentMethod,
    });

    const order: OrderDTO = serializeOrder(created);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (decremented.length > 0) {
      await rollbackStock(decremented);
    }
    console.error("Error in POST /api/orders:", error);
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng lúc này. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
