import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/mongodb";
import { hashPassword } from "../src/lib/utils";
import Product, { type IProduct } from "../src/models/Product";
import User from "../src/models/User";

// Load .env.local first, then fall back to .env if needed.
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config();

type SeedProductInput = Omit<IProduct, "createdAt" | "updatedAt">;

const SEED_PRODUCTS: SeedProductInput[] = [
  // === 1. ĐÈN (4 sản phẩm) ===
  {
    name: "Đèn bàn nấm gốm sứ Minimalist",
    description:
      "Đèn ngủ để bàn dáng nấm với chao đèn tản sáng dịu mắt, phù hợp bàn đầu giường hoặc bàn làm việc.",
    category: "Đèn",
    style: "Minimalist",
    price: 380000,
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    stock: 25,
    attributes: {
      congSuat: "9W LED",
      nhietDoMau: "3000K (Vàng ấm)",
      coDimmer: true,
      chatLieu: "Gốm sứ & Nhựa mờ",
    },
  },
  {
    name: "Đèn cây đứng chao vải Bắc Âu",
    description:
      "Đèn sàn khung gỗ sồi kết hợp chao vải lanh màu kem tạo góc đọc sách ấm cúng.",
    category: "Đèn",
    style: "Bắc Âu",
    price: 1290000,
    imageUrl:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    stock: 14,
    attributes: {
      congSuat: "12W LED E27",
      nhietDoMau: "3500K (Trung tính ấm)",
      coDimmer: false,
      chieuCaoCm: 155,
    },
  },
  {
    name: "Đèn treo tường đồng cổ Vintage",
    description:
      "Đèn gắn tường tay đồng thau chao thủy tinh khói mang lại nét hoài cổ tinh tế.",
    category: "Đèn",
    style: "Vintage",
    price: 650000,
    imageUrl:
      "https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80",
    stock: 18,
    attributes: {
      congSuat: "7W Edison",
      nhietDoMau: "2700K (Vàng cổ điển)",
      coDimmer: true,
      chatLieu: "Đồng thau & Thủy tinh",
    },
  },
  {
    name: "Đèn lồng giấy xếp Japandi Akari",
    description:
      "Đèn bàn giấy washi khung tre mảnh mang ánh sáng dịu nhẹ chuẩn tinh thần Nhật - Bắc Âu.",
    category: "Đèn",
    style: "Japandi",
    price: 490000,
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    stock: 20,
    attributes: {
      congSuat: "8W LED",
      nhietDoMau: "3000K (Vàng ấm)",
      coDimmer: false,
      chatLieu: "Giấy Washi & Tre",
    },
  },

  // === 2. THẢM (4 sản phẩm) ===
  {
    name: "Thảm dệt hình học Boho tua rua",
    description:
      "Thảm cotton dệt phẳng họa tiết thổ cẩm trung tính với tua rua hai đầu, dễ vệ sinh.",
    category: "Thảm",
    style: "Boho",
    price: 540000,
    imageUrl:
      "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80",
    stock: 22,
    attributes: {
      kichThuoc: "120 x 180 cm",
      chatLieu: "Cotton dệt tay",
      doDayMm: 6,
      chongTruot: true,
    },
  },
  {
    name: "Thảm lông ngắn kẻ sọc Bắc Âu",
    description:
      "Thảm trải sàn phòng khách hoặc phòng ngủ sợi tổng hợp mềm mịn, chống bám bụi.",
    category: "Thảm",
    style: "Bắc Âu",
    price: 980000,
    imageUrl:
      "https://images.unsplash.com/photo-1575414003591-ece8d0416c7a?auto=format&fit=crop&w=800&q=80",
    stock: 16,
    attributes: {
      kichThuoc: "160 x 230 cm",
      chatLieu: "Polypropylene lông ngắn",
      doDayMm: 12,
      chongTruot: true,
    },
  },
  {
    name: "Thảm cói tròn đan thủ công Japandi",
    description:
      "Thảm cói tự nhiên đan xoắn tròn tạo điểm nhấn mộc mạc dưới bàn trà hoặc góc thiền.",
    category: "Thảm",
    style: "Japandi",
    price: 420000,
    imageUrl:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
    stock: 30,
    attributes: {
      kichThuoc: "Đường kính 120 cm",
      chatLieu: "Cói tự nhiên 100%",
      doDayMm: 10,
      chongTruot: false,
    },
  },
  {
    name: "Thảm trơn xám khói Minimalist",
    description:
      "Thảm dệt mịn tông xám trung tính tối giản, dễ phối với mọi loại sàn gỗ và gạch.",
    category: "Thảm",
    style: "Minimalist",
    price: 1450000,
    imageUrl:
      "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80",
    stock: 12,
    attributes: {
      kichThuoc: "200 x 280 cm",
      chatLieu: "Sợi Microfiber cao cấp",
      doDayMm: 15,
      chongTruot: true,
    },
  },

  // === 3. KỆ (4 sản phẩm) ===
  {
    name: "Kệ sách đứng 4 tầng gỗ thông Bắc Âu",
    description:
      "Kệ gỗ thông tự nhiên thiết kế chữ A thanh thoát, phù hợp trưng bày sách và cây cảnh nhỏ.",
    category: "Kệ",
    style: "Bắc Âu",
    price: 1150000,
    imageUrl:
      "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80",
    stock: 15,
    attributes: {
      soTang: 4,
      taiTrongKg: 35,
      tuLapRap: true,
      kichThuoc: "60 x 32 x 145 cm",
    },
  },
  {
    name: "Kệ treo tường thanh ngang Minimalist",
    description:
      "Bộ 2 thanh kệ treo tường giấu giá đỡ chịu lực, tiết kiệm diện tích cho phòng trọ và căn hộ nhỏ.",
    category: "Kệ",
    style: "Minimalist",
    price: 260000,
    imageUrl:
      "https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=800&q=80",
    stock: 35,
    attributes: {
      soTang: 2,
      taiTrongKg: 12,
      tuLapRap: true,
      kichThuoc: "80 x 18 x 4 cm",
    },
  },
  {
    name: "Tủ kệ đầu giường mây đan Vintage",
    description:
      "Tủ nhỏ cạnh giường phối cánh mây mắt cáo và tay nắm đồng cổ điển.",
    category: "Kệ",
    style: "Vintage",
    price: 1680000,
    imageUrl:
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80",
    stock: 9,
    attributes: {
      soTang: 2,
      taiTrongKg: 25,
      tuLapRap: false,
      kichThuoc: "45 x 38 x 55 cm",
    },
  },
  {
    name: "Kệ góc đa năng khung thép Hiện đại",
    description:
      "Kệ tam giác bo góc thép sơn tĩnh điện kết hợp mặt gỗ chống ẩm tối ưu góc chết căn phòng.",
    category: "Kệ",
    style: "Hiện đại",
    price: 720000,
    imageUrl:
      "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80",
    stock: 20,
    attributes: {
      soTang: 3,
      taiTrongKg: 30,
      tuLapRap: true,
      kichThuoc: "40 x 40 x 110 cm",
    },
  },

  // === 4. TRANH (4 sản phẩm) ===
  {
    name: "Bộ 3 tranh canvas trừu tượng Hiện đại",
    description:
      "Bộ tranh đường nét hình khối tông đất nung và be giúp mảng tường sofa nổi bật ngay lập tức.",
    category: "Tranh",
    style: "Hiện đại",
    price: 450000,
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    stock: 28,
    attributes: {
      chatLieuKhung: "Composite vân gỗ sồi",
      inCanvas: true,
      soTam: 3,
      kichThuoc: "30 x 40 cm / tấm",
    },
  },
  {
    name: "Tranh tối giản đường nét Line Art Minimalist",
    description:
      "Tranh in nghệ thuật nét vẽ đơn sắc trên nền giấy mỹ thuật dày, khung nhôm đen mảnh.",
    category: "Tranh",
    style: "Minimalist",
    price: 290000,
    imageUrl:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
    stock: 32,
    attributes: {
      chatLieuKhung: "Hợp kim nhôm đen",
      inCanvas: false,
      soTam: 1,
      kichThuoc: "50 x 70 cm",
    },
  },
  {
    name: "Tranh thực vật cổ điển Botanical Vintage",
    description:
      "Tranh vẽ minh họa thảo mộc tông xanh olive trầm ấm kèm khung gỗ óc chó cổ điển.",
    category: "Tranh",
    style: "Vintage",
    price: 340000,
    imageUrl:
      "https://images.unsplash.com/photo-1577720580479-7d839d829c73?auto=format&fit=crop&w=800&q=80",
    stock: 24,
    attributes: {
      chatLieuKhung: "Gỗ óc chó tự nhiên",
      inCanvas: true,
      soTam: 2,
      kichThuoc: "40 x 55 cm / tấm",
    },
  },
  {
    name: "Tranh vải treo tường macrame Boho",
    description:
      "Tác phẩm treo tường thắt dây cotton thủ công trên thanh gỗ lũa tạo chiều sâu ấm áp.",
    category: "Tranh",
    style: "Boho",
    price: 320000,
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    stock: 19,
    attributes: {
      chatLieuKhung: "Thanh gỗ tự nhiên",
      inCanvas: false,
      soTam: 1,
      kichThuoc: "55 x 75 cm",
    },
  },

  // === 5. CÂY CẢNH (3 sản phẩm) ===
  {
    name: "Cây Trầu Bà Lá Xẻ Monstera chậu gốm",
    description:
      "Cây nội thất lọc không khí khỏe, tán lá xanh mướt phù hợp đặt cạnh cửa sổ hoặc góc sofa.",
    category: "Cây cảnh",
    style: "Bắc Âu",
    price: 460000,
    imageUrl:
      "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
    stock: 22,
    attributes: {
      chieuCaoCm: 75,
      loaiChau: "Gốm trắng mờ kèm đĩa lót",
      tanSuatTuoi: "2 lần/tuần",
      uaBongRam: true,
    },
  },
  {
    name: "Cây Lưỡi Hổ để bàn Japandi",
    description:
      "Cây Lưỡi Hổ dễ chăm sóc, nhả oxy ban đêm, đặt trong chậu xi măng tối giản.",
    category: "Cây cảnh",
    style: "Japandi",
    price: 180000,
    imageUrl:
      "https://images.unsplash.com/photo-1463320898484-cdee8141c787?auto=format&fit=crop&w=800&q=80",
    stock: 40,
    attributes: {
      chieuCaoCm: 35,
      loaiChau: "Xi măng nhẹ xám",
      tanSuatTuoi: "1 lần/tuần",
      uaBongRam: true,
    },
  },
  {
    name: "Cây Bàng Singapore cỡ lớn Hiện đại",
    description:
      "Dáng cây thẳng thanh lịch tạo điểm nhấn xanh cao ráo cho phòng khách hoặc studio.",
    category: "Cây cảnh",
    style: "Hiện đại",
    price: 890000,
    imageUrl:
      "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=800&q=80",
    stock: 11,
    attributes: {
      chieuCaoCm: 135,
      loaiChau: "Giỏ cói đan lót nhựa",
      tanSuatTuoi: "2 lần/tuần",
      uaBongRam: false,
    },
  },

  // === 6. GƯƠNG (3 sản phẩm) ===
  {
    name: "Gương đứng toàn thân vòm cong Minimalist",
    description:
      "Gương toàn thân viền hợp kim mảnh giúp nhân đôi cảm giác rộng rãi và phản chiếu ánh sáng tự nhiên.",
    category: "Gương",
    style: "Minimalist",
    price: 1350000,
    imageUrl:
      "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    stock: 15,
    attributes: {
      kieuDang: "Vòm cong toàn thân có chân tựa",
      chatLieuVien: "Nhôm sơn tĩnh điện đen",
      chongVo: true,
      kichThuoc: "60 x 165 cm",
    },
  },
  {
    name: "Gương tròn treo tường dây da Vintage",
    description:
      "Gương tròn treo tường dây đai da bò tổng hợp phù hợp khu vực bàn trang điểm hoặc lối vào.",
    category: "Gương",
    style: "Vintage",
    price: 520000,
    imageUrl:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80",
    stock: 20,
    attributes: {
      kieuDang: "Tròn treo dây da",
      chatLieuVien: "Gỗ sồi & Da PU nâu",
      chongVo: true,
      kichThuoc: "Đường kính 60 cm",
    },
  },
  {
    name: "Gương lượn sóng viền nỉ Hiện đại",
    description:
      "Gương thiết kế dáng sóng bất đối xứng viền bọc nỉ kem cực kỳ hợp góc chụp ảnh OOTD.",
    category: "Gương",
    style: "Hiện đại",
    price: 1790000,
    imageUrl:
      "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=800&q=80",
    stock: 10,
    attributes: {
      kieuDang: "Lượn sóng dáng đứng",
      chatLieuVien: "Gỗ bọc mút vải nỉ",
      chongVo: true,
      kichThuoc: "65 x 170 cm",
    },
  },

  // === 7. GỐI & CHĂN (3 sản phẩm) ===
  {
    name: "Bộ 2 gối tựa lưng linen trơn Minimalist",
    description:
      "Gối tựa sofa và giường ngủ chất liệu vải lanh thoáng mát kèm ruột bông êm ái.",
    category: "Gối & Chăn",
    style: "Minimalist",
    price: 220000,
    imageUrl:
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
    stock: 36,
    attributes: {
      soLuongTrongBo: 2,
      thaoVoGiatDuoc: true,
      chatLieu: "Vải Linen pha Cotton",
      kichThuoc: "45 x 45 cm",
    },
  },
  {
    name: "Chăn phủ sofa dệt thổ cẩm Boho",
    description:
      "Khăn chăn phủ ghế sofa hoặc cuối giường họa tiết dệt nổi phối tua rua ấm áp.",
    category: "Gối & Chăn",
    style: "Boho",
    price: 390000,
    imageUrl:
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    stock: 25,
    attributes: {
      soLuongTrongBo: 1,
      thaoVoGiatDuoc: true,
      chatLieu: "Cotton dệt thoi",
      kichThuoc: "130 x 180 cm",
    },
  },
  {
    name: "Set vỏ gối & chăn đũi màu be Japandi",
    description:
      "Combo ga gối mỏng nhẹ phong cách tối giản Nhật Bản mang lại giấc ngủ thư thái.",
    category: "Gối & Chăn",
    style: "Japandi",
    price: 120000,
    imageUrl:
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80",
    stock: 38,
    attributes: {
      soLuongTrongBo: 2,
      thaoVoGiatDuoc: true,
      chatLieu: "Cotton đũi mềm",
      kichThuoc: "48 x 74 cm",
    },
  },

  // === 8. BÀN GHẾ (3 sản phẩm) ===
  {
    name: "Bàn trà tròn chân gỗ sồi Bắc Âu",
    description:
      "Bàn trà mặt MDF phủ melamine chống xước kết hợp 3 chân gỗ sồi vững chãi.",
    category: "Bàn ghế",
    style: "Bắc Âu",
    price: 850000,
    imageUrl:
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80",
    stock: 16,
    attributes: {
      mauSac: "Trắng mờ & Gỗ sồi sáng",
      taiTrongKg: 40,
      chatLieu: "Gỗ MDF & Gỗ sồi",
      kichThuoc: "Đường kính 60 x Cao 45 cm",
    },
  },
  {
    name: "Ghế thư giãn đan mây khung gỗ Vintage",
    description:
      "Ghế tựa phòng đọc sách khung gỗ tần bì uốn cong kết hợp lưng tựa mây đan thoáng khí.",
    category: "Bàn ghế",
    style: "Vintage",
    price: 2950000,
    imageUrl:
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80",
    stock: 6,
    attributes: {
      mauSac: "Nâu óc chó & Mây tự nhiên",
      taiTrongKg: 120,
      chatLieu: "Gỗ tần bì & Mây tự nhiên",
      kichThuoc: "62 x 68 x 76 cm",
    },
  },
  {
    name: "Ghế đôn bọc nỉ Boucle Hiện đại",
    description:
      "Ghế đôn tròn bọc vải lông cừu nhân tạo Boucle xu hướng, dùng làm ghế phụ hoặc gác chân.",
    category: "Bàn ghế",
    style: "Hiện đại",
    price: 2150000,
    imageUrl:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    stock: 8,
    attributes: {
      mauSac: "Trắng kem Boucle",
      taiTrongKg: 110,
      chatLieu: "Khung gỗ thông & Vải Boucle",
      kichThuoc: "45 x 45 x 42 cm",
    },
  },
];

async function seed() {
  try {
    console.log("Đang kết nối MongoDB...");
    await connectDB();

    await Product.deleteMany({});
    const insertedProducts = await Product.insertMany(SEED_PRODUCTS);

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@roomify.ai").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        email: adminEmail,
        password: hashPassword(adminPassword),
        name: "Roomify Admin",
        role: "ADMIN",
      },
      { upsert: true, new: true }
    );

    const categoryCounts = insertedProducts.reduce<Record<string, number>>(
      (acc, product) => {
        acc[product.category] = (acc[product.category] || 0) + 1;
        return acc;
      },
      {}
    );

    console.log(`Đã seed thành công ${insertedProducts.length} sản phẩm decor:`);
    for (const [category, count] of Object.entries(categoryCounts)) {
      console.log(`  - ${category}: ${count} sản phẩm`);
    }
    console.log(`Đã cấu hình tài khoản Admin: ${adminEmail}`);
  } catch (error) {
    console.error("Lỗi khi chạy seed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Đã đóng kết nối MongoDB.");
  }
}

void seed();
