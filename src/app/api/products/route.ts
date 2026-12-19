import { NextRequest, NextResponse } from "next/server";
import type { FilterQuery, SortOrder, Types } from "mongoose";
import { requireAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { serializeProduct, validateProductPayload } from "@/lib/serializers";
import Product, { type IProduct } from "@/models/Product";
import type { ProductDTO } from "@/types/store";

interface ProductLean extends IProduct {
  _id: Types.ObjectId;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category")?.trim() || "";
  const style = searchParams.get("style")?.trim() || "";
  const search = searchParams.get("search")?.trim() || "";
  const sortParam = searchParams.get("sort")?.trim() || "newest";
  const inStockOnly = searchParams.get("inStockOnly") === "true";

  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");

  const filter: FilterQuery<IProduct> = {};

  if (category && category !== "ALL") {
    filter.category = category;
  }

  if (style && style !== "ALL") {
    filter.style = style;
  }

  if (inStockOnly) {
    filter.stock = { $gt: 0 };
  }

  const priceFilter: Record<string, number> = {};
  if (minPriceRaw !== null && minPriceRaw.trim() !== "") {
    const minPrice = Number(minPriceRaw);
    if (Number.isFinite(minPrice) && minPrice >= 0) {
      priceFilter.$gte = minPrice;
    }
  }
  if (maxPriceRaw !== null && maxPriceRaw.trim() !== "") {
    const maxPrice = Number(maxPriceRaw);
    if (Number.isFinite(maxPrice) && maxPrice >= 0) {
      priceFilter.$lte = maxPrice;
    }
  }
  if (Object.keys(priceFilter).length > 0) {
    filter.price = priceFilter;
  }

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: safeRegex }, { description: safeRegex }];
  }

  let sortOption: Record<string, SortOrder> = { createdAt: -1 };
  if (sortParam === "price_asc") {
    sortOption = { price: 1 };
  } else if (sortParam === "price_desc") {
    sortOption = { price: -1 };
  }

  try {
    await connectDB();

    const docs = await Product.find(filter)
      .sort(sortOption)
      .lean<ProductLean[]>();

    const products: ProductDTO[] = docs.map((doc) => serializeProduct(doc));

    return NextResponse.json(
      { products, total: products.length },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET /api/products:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách sản phẩm lúc này." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = requireAdmin(request);
  if ("response" in auth) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu sản phẩm không phải JSON hợp lệ." },
      { status: 400 }
    );
  }

  const validation = validateProductPayload(body);
  if ("error" in validation) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    await connectDB();
    const created = await Product.create(validation.data);
    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/products:", error);
    return NextResponse.json(
      { error: "Không thể tạo sản phẩm mới lúc này." },
      { status: 500 }
    );
  }
}
