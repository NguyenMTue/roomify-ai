import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { formatVND } from "./utils";

export interface CatalogProductForAI {
  id: string;
  name: string;
  category: string;
  style: string;
  price: number;
}

export interface GeminiSelectedProduct {
  productId: string;
  reason: string;
}

export interface GeminiRoomAnalysisResult {
  roomAssessment: string;
  score: number;
  improvementTips: string[];
  selectedProducts: GeminiSelectedProduct[];
}

export interface AnalyzeRoomInput {
  imageBase64: string;
  budget: number;
  style: string;
  note?: string;
  catalog: CatalogProductForAI[];
}

const DATA_URL_REGEX =
  /^data:(image\/(?:jpeg|jpg|png|webp|heic|heif));base64,([A-Za-z0-9+/=\r\n]+)$/i;

const ROOM_ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "roomAssessment",
    "score",
    "improvementTips",
    "selectedProducts",
  ],
  properties: {
    roomAssessment: {
      type: Type.STRING,
      description:
        "Nhận xét tổng quan về hiện trạng căn phòng (ánh sáng, bố cục, màu sắc, điểm mạnh/hạn chế) bằng tiếng Việt.",
    },
    score: {
      type: Type.INTEGER,
      description: "Điểm thẩm mỹ và công năng hiện tại của căn phòng từ 1 đến 10.",
    },
    improvementTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Danh sách 3-4 gợi ý cải tạo và bố trí không gian cụ thể.",
    },
    selectedProducts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["productId", "reason"],
        properties: {
          productId: {
            type: Type.STRING,
            description: "ID chính xác của sản phẩm từ danh sách catalog.",
          },
          reason: {
            type: Type.STRING,
            description:
              "Lý do chọn sản phẩm này và vị trí gợi ý đặt trong ảnh phòng.",
          },
        },
      },
      description:
        "Danh sách 2-5 sản phẩm decor kết hợp hài hòa và có tổng giá <= ngân sách.",
    },
  },
};

export function parseBase64DataUrl(dataUrl: string): {
  mimeType: string;
  data: string;
} {
  const trimmed = dataUrl.trim();
  const match = DATA_URL_REGEX.exec(trimmed);
  if (!match) {
    throw new Error(
      "Định dạng ảnh base64 không hợp lệ. Vui lòng chọn ảnh JPEG, PNG hoặc WebP."
    );
  }

  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  const data = match[2].replace(/[\r\n\s]+/g, "");

  if (!data) {
    throw new Error("Dữ liệu ảnh trống.");
  }

  return { mimeType, data };
}

function isModelNotFoundError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("404") ||
    message.includes("not found") ||
    message.includes("is not supported")
  );
}

function parseGeminiJsonResponse(rawText: string | undefined): GeminiRoomAnalysisResult {
  if (!rawText) {
    throw new Error("Gemini không trả về nội dung phân tích.");
  }

  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as Partial<GeminiRoomAnalysisResult>;

  if (
    typeof parsed.roomAssessment !== "string" ||
    !parsed.roomAssessment.trim() ||
    !Array.isArray(parsed.improvementTips) ||
    !Array.isArray(parsed.selectedProducts)
  ) {
    throw new Error("Phản hồi JSON từ Gemini thiếu trường bắt buộc.");
  }

  const numericScore = Number(parsed.score);
  const clampedScore = Number.isFinite(numericScore)
    ? Math.min(10, Math.max(1, Math.round(numericScore)))
    : 7;

  const improvementTips = parsed.improvementTips
    .filter((tip): tip is string => typeof tip === "string" && tip.trim().length > 0)
    .map((tip) => tip.trim())
    .slice(0, 5);

  const selectedProducts = parsed.selectedProducts
    .filter(
      (item): item is GeminiSelectedProduct =>
        Boolean(item) &&
        typeof item.productId === "string" &&
        item.productId.trim().length > 0 &&
        typeof item.reason === "string" &&
        item.reason.trim().length > 0
    )
    .map((item) => ({
      productId: item.productId.trim(),
      reason: item.reason.trim(),
    }));

  return {
    roomAssessment: parsed.roomAssessment.trim(),
    score: clampedScore,
    improvementTips:
      improvementTips.length > 0
        ? improvementTips
        : ["Tối ưu ánh sáng ấm và bố trí thêm điểm nhấn decor gọn gàng."],
    selectedProducts,
  };
}

function buildPrompt(input: AnalyzeRoomInput): string {
  const noteSection = input.note?.trim()
    ? `- Ghi chú thêm từ người dùng: "${input.note.trim()}"`
    : "- Ghi chú thêm từ người dùng: Không có";

  return [
    "Bạn là chuyên gia thiết kế nội thất và decor phòng của Roomify AI.",
    "Hãy quan sát kỹ bức ảnh căn phòng được đính kèm và tư vấn cải tạo theo yêu cầu sau:",
    `- Phong cách mong muốn: ${input.style}`,
    `- Ngân sách tối đa: ${formatVND(input.budget)} (${input.budget} VND)`,
    noteSection,
    "",
    "Danh sách sản phẩm decor hiện có trong kho (chỉ gồm các món có giá <= ngân sách):",
    JSON.stringify(input.catalog),
    "",
    "QUY TẮC BẮT BUỘC:",
    "1. Trả lời hoàn toàn bằng tiếng Việt tự nhiên, súc tích, thực tế.",
    "2. Chấm điểm hiện trạng phòng (score) từ 1 đến 10 và đưa ra 3-4 gợi ý cải tạo (improvementTips) bám sát ảnh thật.",
    "3. Chọn từ 2 đến 5 sản phẩm đa dạng danh mục (không trùng productId) từ danh sách trên để tạo thành 1 combo hài hòa.",
    "4. CHỈ sử dụng đúng giá trị `id` từ danh sách trên cho trường `productId`. Không tự bịa ID.",
    `5. TỔNG GIÁ TIỀN các sản phẩm bạn chọn BẮT BUỘC phải <= ${input.budget} VND. Ưu tiên sản phẩm cùng phong cách "${input.style}" trước, nếu thiếu có thể phối món trung tính hợp mắt.`,
    "6. Mỗi sản phẩm trong `selectedProducts` cần giải thích rõ vị trí đặt và lý do giúp căn phòng đẹp hơn.",
  ].join("\n");
}

/**
 * Call Gemini Vision with Structured JSON Output to analyze a room image
 * and select a budget-constrained decor combo from the MongoDB catalog.
 */
export async function analyzeRoomWithGemini(
  input: AnalyzeRoomInput
): Promise<GeminiRoomAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "Thiếu GEMINI_API_KEY hợp lệ. Vui lòng cấu hình trong .env.local."
    );
  }

  const { mimeType, data } = parseBase64DataUrl(input.imageBase64);
  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(input);

  const modelCandidates = Array.from(
    new Set(
      [
        process.env.GEMINI_MODEL?.trim(),
        "gemini-3.8-flash",
        "gemini-flash-latest",
        "gemini-2.5-flash",
      ].filter((m): m is string => Boolean(m))
    )
  );

  const invokeModel = async (model: string) =>
    ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data,
              },
            },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: ROOM_ANALYSIS_SCHEMA,
        temperature: 0.4,
      },
    });

  let response;
  for (let i = 0; i < modelCandidates.length; i += 1) {
    const model = modelCandidates[i];
    try {
      response = await invokeModel(model);
      break;
    } catch (error) {
      const hasMore = i < modelCandidates.length - 1;
      if (hasMore && isModelNotFoundError(error)) {
        const msg = error instanceof Error ? error.message : String(error);
        console.warn(`Gemini model "${model}" unavailable, trying fallback:`, msg);
        continue;
      }
      throw error;
    }
  }

  return parseGeminiJsonResponse(response?.text);
}
