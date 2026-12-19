import { Schema, model, models, type Model } from "mongoose";

export const PRODUCT_CATEGORIES = [
  "Đèn",
  "Thảm",
  "Kệ",
  "Tranh",
  "Cây cảnh",
  "Gương",
  "Gối & Chăn",
  "Bàn ghế",
] as const;

export const PRODUCT_STYLES = [
  "Minimalist",
  "Vintage",
  "Bắc Âu",
  "Hiện đại",
  "Japandi",
  "Boho",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ProductStyle = (typeof PRODUCT_STYLES)[number];
export type ProductAttributes = Record<string, string | number | boolean>;

export interface IProduct {
  name: string;
  description: string;
  category: string;
  style: string;
  price: number;
  imageUrl: string;
  stock: number;
  attributes: ProductAttributes;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    style: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    // Polymorphic schema field: each decor category stores distinct key-value specs.
    attributes: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    collection: "products",
  }
);

ProductSchema.index({ category: 1, style: 1, price: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ style: 1 });
ProductSchema.index({ name: "text" });

const Product: Model<IProduct> =
  (models.Product as Model<IProduct>) ||
  model<IProduct>("Product", ProductSchema);

export default Product;
