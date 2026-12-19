import type { CartStorageItem } from "@/types/ai";

export type CartItem = CartStorageItem;

export const PRODUCT_CATEGORY_OPTIONS = [
  "Đèn",
  "Thảm",
  "Kệ",
  "Tranh",
  "Cây cảnh",
  "Gương",
  "Gối & Chăn",
  "Bàn ghế",
] as const;

export const PRODUCT_STYLE_OPTIONS = [
  "Minimalist",
  "Vintage",
  "Bắc Âu",
  "Hiện đại",
  "Japandi",
  "Boho",
] as const;

export interface ProductDTO {
  _id: string;
  name: string;
  description: string;
  category: string;
  style: string;
  price: number;
  imageUrl: string;
  stock: number;
  attributes: Record<string, string | number | boolean>;
  createdAt?: string;
}

export interface OrderItemDTO {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface CustomerInfoDTO {
  fullName: string;
  phone: string;
  address: string;
  note?: string;
}

export type OrderStatusDTO =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethodDTO = "COD" | "VIETQR";

export interface OrderDTO {
  _id: string;
  orderCode: string;
  customerInfo: CustomerInfoDTO;
  items: OrderItemDTO[];
  totalAmount: number;
  status: OrderStatusDTO;
  paymentMethod: PaymentMethodDTO;
  createdAt: string;
}

export const ATTRIBUTE_LABELS: Record<string, string> = {
  congSuat: "Công suất",
  nhietDoMau: "Nhiệt độ màu",
  coDimmer: "Điều chỉnh độ sáng",
  chatLieu: "Chất liệu",
  chieuCaoCm: "Chiều cao",
  kichThuoc: "Kích thước",
  doDayMm: "Độ dày",
  chongTruot: "Chống trượt",
  soTang: "Số tầng",
  taiTrongKg: "Tải trọng tối đa",
  tuLapRap: "Tự lắp ráp",
  chatLieuKhung: "Chất liệu khung",
  inCanvas: "In Canvas",
  soTam: "Số tấm",
  loaiChau: "Loại chậu",
  tanSuatTuoi: "Tần suất tưới",
  uaBongRam: "Ưa bóng râm",
  kieuDang: "Kiểu dáng",
  chatLieuVien: "Chất liệu viền",
  chongVo: "An toàn chống vỡ",
  soLuongTrongBo: "Số lượng trong bộ",
  thaoVoGiatDuoc: "Tháo vỏ giặt được",
  mauSac: "Màu sắc",
};

export function formatAttributeValue(
  key: string,
  value: string | number | boolean
): string {
  if (typeof value === "boolean") {
    return value ? "Có" : "Không";
  }
  if (key === "chieuCaoCm") return `${value} cm`;
  if (key === "doDayMm") return `${value} mm`;
  if (key === "taiTrongKg") return `${value} kg`;
  return String(value);
}
