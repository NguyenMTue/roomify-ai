import { NextRequest, NextResponse } from "next/server";
import type { FilterQuery, SortOrder, Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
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

    const products: ProductDTO[] = docs.map((doc) => ({
      _id: String(doc._id),
      name: doc.name,
      description: doc.description ?? "",
      category: doc.category,
      style: doc.style,
      price: doc.price,
      imageUrl: doc.imageUrl,
      stock: doc.stock,
      attributes:
        doc.attributes && typeof doc.attributes === "object"
          ? doc.attributes
          : {},
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : undefined,
    }));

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
