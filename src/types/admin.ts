import type { OrderStatusDTO } from "@/types/store";

export const ORDER_STATUS_OPTIONS: readonly OrderStatusDTO[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPING",
  "COMPLETED",
  "CANCELLED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatusDTO, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao hàng",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatusDTO, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-sky-100 text-sky-800 border-sky-200",
  SHIPPING: "bg-indigo-100 text-indigo-800 border-indigo-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
};

export interface RevenueByStatusDTO {
  status: OrderStatusDTO;
  orderCount: number;
  totalRevenue: number;
}

export interface TopProductDTO {
  productId: string;
  name: string;
  imageUrl: string;
  totalQuantitySold: number;
  totalRevenue: number;
  orderAppearances: number;
}

export interface PopularAIStyleDTO {
  style: string;
  sessionCount: number;
  avgBudget: number;
  avgEstimatedPrice: number;
  avgScore: number;
}

export interface CategoryInventoryDTO {
  category: string;
  productCount: number;
  totalStock: number;
  avgPrice: number;
}

export interface AdminStatsDTO {
  summary: {
    totalOrders: number;
    pendingOrders: number;
    grossRevenue: number;
    completedRevenue: number;
    totalAISessions: number;
    totalProducts: number;
  };
  revenueByStatus: RevenueByStatusDTO[];
  topSellingProducts: TopProductDTO[];
  popularAIStyles: PopularAIStyleDTO[];
  inventoryByCategory: CategoryInventoryDTO[];
}
