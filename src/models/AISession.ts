import { Schema, Types, model, models, type Model } from "mongoose";

export interface IAIAnalysis {
  roomAssessment: string;
  score: number;
  improvementTips: string[];
}

export interface IRecommendedProductSnapshot {
  productId: Types.ObjectId;
  name: string;
  category: string;
  style: string;
  price: number;
  imageUrl: string;
  reason: string;
}

export interface IAISession {
  inputImageUrl: string;
  budget: number;
  style: string;
  note: string;
  aiAnalysis: IAIAnalysis;
  recommendedProducts: IRecommendedProductSnapshot[];
  totalEstimatedPrice: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const RecommendedProductSnapshotSchema =
  new Schema<IRecommendedProductSnapshot>(
    {
      productId: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      name: {
        type: String,
        required: true,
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
      reason: {
        type: String,
        required: true,
        trim: true,
      },
    },
    { _id: false }
  );

const AIAnalysisSchema = new Schema<IAIAnalysis>(
  {
    roomAssessment: {
      type: String,
      required: true,
      trim: true,
    },
    score: {
      type: Number,
      min: 1,
      max: 10,
      default: 7,
    },
    improvementTips: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const AISessionSchema = new Schema<IAISession>(
  {
    inputImageUrl: {
      type: String,
      required: true,
    },
    budget: {
      type: Number,
      required: true,
      min: 0,
    },
    style: {
      type: String,
      required: true,
      trim: true,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
    aiAnalysis: {
      type: AIAnalysisSchema,
      required: true,
    },
    recommendedProducts: {
      type: [RecommendedProductSnapshotSchema],
      default: [],
    },
    totalEstimatedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
    collection: "ai_sessions",
  }
);

AISessionSchema.index({ style: 1 });
AISessionSchema.index({ createdAt: -1 });

const AISession: Model<IAISession> =
  (models.AISession as Model<IAISession>) ||
  model<IAISession>("AISession", AISessionSchema);

export default AISession;
