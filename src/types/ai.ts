export const ROOM_STYLES = [
  "Minimalist",
  "Vintage",
  "Bắc Âu",
  "Hiện đại",
  "Japandi",
  "Boho",
] as const;

export type RoomStyle = (typeof ROOM_STYLES)[number];

export interface AIAnalysisDTO {
  roomAssessment: string;
  score: number;
  improvementTips: string[];
}

export interface RecommendedProductDTO {
  productId: string;
  name: string;
  category: string;
  style: string;
  price: number;
  imageUrl: string;
  reason: string;
}

export interface AISessionDTO {
  _id: string;
  inputImageUrl: string;
  budget: number;
  style: string;
  note: string;
  aiAnalysis: AIAnalysisDTO;
  recommendedProducts: RecommendedProductDTO[];
  totalEstimatedPrice: number;
  createdAt: string;
}

export interface CartStorageItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}
