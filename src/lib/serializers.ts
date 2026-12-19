import type { Types } from "mongoose";
import type { IOrder } from "@/models/Order";
import type { IProduct, ProductAttributes } from "@/models/Product";
import type { OrderDTO, ProductDTO } from "@/types/store";

export interface ProductDocLike extends IProduct {
  _id: Types.ObjectId | string;
}

export interface OrderDocLike extends Omit<IOrder, "items"> {
  _id: Types.ObjectId | string;
  items: Array<{
    productId: Types.ObjectId | string;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }>;
}

export function serializeProduct(doc: ProductDocLike): ProductDTO {
  return {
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
  };
}

export function serializeOrder(doc: OrderDocLike): OrderDTO {
  return {
    _id: String(doc._id),
    orderCode: doc.orderCode,
    customerInfo: {
      fullName: doc.customerInfo.fullName,
      phone: doc.customerInfo.phone,
      address: doc.customerInfo.address,
      note: doc.customerInfo.note ?? "",
    },
    items: doc.items.map((item) => ({
      productId: String(item.productId),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      imageUrl: item.imageUrl,
    })),
    totalAmount: doc.totalAmount,
    status: doc.status,
    paymentMethod: doc.paymentMethod,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
  };
}

export interface SanitizedProductInput {
  name: string;
  description: string;
  category: string;
  style: string;
  price: number;
  stock: number;
  imageUrl: string;
  attributes: ProductAttributes;
}

export function sanitizeProductAttributes(raw: unknown): ProductAttributes {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const result: ProductAttributes = {};
  for (const [rawKey, rawVal] of Object.entries(raw)) {
    const key = rawKey.trim();
    if (!key) continue;

    if (typeof rawVal === "boolean") {
      result[key] = rawVal;
    } else if (typeof rawVal === "number" && Number.isFinite(rawVal)) {
      result[key] = rawVal;
    } else if (typeof rawVal === "string") {
      const trimmed = rawVal.trim();
      if (trimmed !== "") {
        result[key] = trimmed;
      }
    }
  }
  return result;
}

export function validateProductPayload(
  rawBody: unknown
): { data: SanitizedProductInput } | { error: string } {
  if (!rawBody || typeof rawBody !== "object") {
    return { error: "Dữ liệu sản phẩm không hợp lệ." };
  }

  const body = rawBody as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const style = typeof body.style === "string" ? body.style.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const price = Number(body.price);
  const stock = Number(body.stock);

  if (!name || !category || !style) {
    return {
      error: "Vui lòng nhập đầy đủ Tên sản phẩm, Danh mục và Phong cách.",
    };
  }

  if (!Number.isFinite(price) || price < 0) {
    return { error: "Giá sản phẩm phải là số không âm." };
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "Số lượng tồn kho phải là số nguyên không âm." };
  }

  if (!imageUrl) {
    return { error: "Vui lòng cung cấp đường dẫn ảnh sản phẩm (imageUrl)." };
  }

  return {
    data: {
      name,
      description,
      category,
      style,
      price: Math.round(price),
      stock,
      imageUrl,
      attributes: sanitizeProductAttributes(body.attributes),
    },
  };
}
