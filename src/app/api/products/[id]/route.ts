import { NextRequest, NextResponse } from "next/server";
import mongoose, { type Types } from "mongoose";
import { requireAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { serializeProduct, validateProductPayload } from "@/lib/serializers";
import Product, { type IProduct } from "@/models/Product";

interface ProductLean extends IProduct {
  _id: Types.ObjectId;
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Mã sản phẩm không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const doc = await Product.findById(id).lean<ProductLean | null>();
    if (!doc) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product: serializeProduct(doc) }, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Không thể tải thông tin sản phẩm." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Mã sản phẩm không hợp lệ." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật không phải JSON hợp lệ." },
      { status: 400 }
    );
  }

  const validation = validateProductPayload(body);
  if ("error" in validation) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: validation.data },
      { new: true, runValidators: true }
    ).lean<ProductLean | null>();

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm để cập nhật." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { product: serializeProduct(updated) },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in PUT /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm lúc này." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Mã sản phẩm không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const deleted = await Product.findByIdAndDelete(id).lean<ProductLean | null>();
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm để xóa." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: id }, { status: 200 });
  } catch (error) {
    console.error("Error in DELETE /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm lúc này." },
      { status: 500 }
    );
  }
}
