# Roomify AI — Ứng dụng AI Tư vấn & Cải tạo Không gian Phòng

**Roomify AI** là ứng dụng web MVP xây dựng trên **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **MongoDB Atlas (Mongoose)** và **Google Gemini Vision (`@google/genai`)**. Người dùng có thể tải lên ảnh căn phòng hiện tại, chọn phong cách và mức ngân sách tối đa để AI đánh giá không gian, gợi ý bố trí và phối sẵn combo đồ decor vừa khít ngân sách để đặt mua ngay.

---

## Tính năng chính

- **Trang chủ (`/`)**: Hero giới thiệu quy trình 3 bước, hiển thị sản phẩm decor nổi bật lấy trực tiếp từ MongoDB và phần tóm tắt kiến trúc NoSQL.
- **AI Thiết kế Phòng (`/ai-design`)**:
  - Kéo thả / chọn ảnh phòng (nén ảnh tự động qua HTML Canvas trước khi gửi).
  - Chọn ngân sách tối đa và phong cách (`Minimalist`, `Vintage`, `Bắc Âu`, `Hiện đại`, `Japandi`, `Boho`).
  - Gemini Vision trả về **Structured JSON** gồm điểm hiện trạng, nhận xét, 3–4 gợi ý cải tạo và combo sản phẩm có tổng tiền luôn $\le$ ngân sách.
  - Bấm **"Thêm tất cả combo vào giỏ hàng"** và xem lại **Lịch sử tư vấn AI gần đây** lưu trên MongoDB.
- **Cửa hàng Decor (`/products`)**: Lọc theo danh mục, phong cách, khoảng giá, tìm kiếm theo tên/mô tả, sắp xếp và xem Modal chi tiết hiển thị thông số động của từng loại đồ.
- **Giỏ hàng (`/cart`) & Thanh toán (`/checkout`)**: Đồng bộ `localStorage` (`CartContext`), đặt hàng không cần đăng nhập (Guest Checkout), hỗ trợ **COD** và **VietQR**, tự động trừ tồn kho nguyên tử và tạo mã đơn `RMF-YYYYMMDD-XXXX`.
- **Quản trị (`/admin`)**: Đăng nhập bảo mật bằng cookie `httpOnly` (HMAC-SHA256), xem Dashboard thống kê MongoDB Aggregation, CRUD sản phẩm (hỗ trợ nhập `attributes` động) và cập nhật trạng thái đơn hàng.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Database & ODM:** MongoDB Atlas, Mongoose 8
- **AI Multimodal:** Google Gemini API (`@google/genai`) với Structured JSON Output

---

## Kiến trúc MongoDB NoSQL

Hệ thống sử dụng 4 collections: `products`, `ai_sessions`, `orders` và `users`, tập trung vào 3 kỹ thuật cốt lõi của NoSQL:

1. **Polymorphic Schema (`products.attributes`)**:
   - Trường `attributes` sử dụng `Schema.Types.Mixed` để lưu thuộc tính chuyên biệt theo từng danh mục decor trong cùng một collection:
     - *Đèn:* `congSuat`, `nhietDoMau`, `coDimmer`, `chatLieu`
     - *Thảm:* `kichThuoc`, `chatLieu`, `doDayMm`, `chongTruot`
     - *Kệ:* `soTang`, `taiTrongKg`, `tuLapRap`
     - *Cây cảnh:* `chieuCaoCm`, `loaiChau`, `tanSuatTuoi`, `uaBongRam`
2. **Embedded Documents (`orders.items` & `ai_sessions.recommendedProducts`)**:
   - Nhúng trực tiếp snapshot sản phẩm (`productId`, `name`, `price`, `imageUrl`, `quantity` hoặc `reason`) vào từng document đơn hàng và phiên tư vấn AI.
   - Đảm bảo lịch sử giá mua và tư vấn không bị biến đổi nếu Admin cập nhật giá sản phẩm về sau, đồng thời truy xuất 1 lần không cần `$lookup` nhiều bảng.
3. **Aggregation Pipeline & Indexing**:
   - **Indexes đã đánh:**
     - `products`: `{ category: 1, style: 1, price: 1 }`, `{ price: 1 }`, `{ style: 1 }`, text index trên `name`.
     - `ai_sessions`: `{ style: 1 }`, `{ createdAt: -1 }`.
     - `orders`: `{ status: 1, createdAt: -1 }`, `{ createdAt: -1 }`, unique `orderCode`.
   - **Aggregation Pipeline (`/api/admin/stats`):**
     - Doanh thu theo trạng thái đơn (`$group`, `$sort`).
     - Top 5 sản phẩm bán chạy nhất từ mảng embedded `items` (`$match`, `$unwind`, `$group`, `$sort`, `$limit`).
     - Thống kê phong cách AI được tư vấn nhiều nhất & ngân sách trung bình (`$group`, `$avg`, `$sort`).
     - Tồn kho & giá trung bình theo danh mục (`$group`, `$sort`).

---

## Cài đặt & Chạy Local

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình biến môi trường
Tạo file `.env.local` từ `.env.example`:
```bash
cp .env.example .env.local
```
Điền đầy đủ các giá trị vào `.env.local`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/roomify-ai?retryWrites=true&w=majority
GEMINI_API_KEY=your_gemini_api_key_here
ADMIN_SECRET=change_this_to_a_strong_random_secret
ADMIN_EMAIL=admin@roomify.ai
ADMIN_PASSWORD=admin123
```

### 3. Nạp dữ liệu mẫu (Seed)
Chạy script để nạp 28 sản phẩm decor đa dạng danh mục và tài khoản Admin mặc định (`admin@roomify.ai` / `admin123`):
```bash
npm run seed
```

### 4. Khởi chạy server phát triển
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:3000`.

### 5. Kiểm tra chất lượng code & build
```bash
npm run lint
npx tsc --noEmit
npm run build
```

---

## Danh sách Routes & API Endpoints

| Route / API | Mô tả |
| :--- | :--- |
| `/` | Trang chủ giới thiệu tính năng AI, sản phẩm nổi bật & kiến trúc NoSQL |
| `/ai-design` | Tải ảnh phòng, nhận phân tích Gemini Vision & thêm cả combo vào giỏ |
| `/products` | Cửa hàng decor, lọc đa tiêu chí & xem thông số động trong Modal |
| `/cart` | Quản lý giỏ hàng lưu trên `localStorage` |
| `/checkout` | Đặt hàng Guest (`COD` / `VietQR`), hiển thị mã đơn hàng |
| `/admin` | Đăng nhập & 3 tab: Thống kê Aggregation, Quản lý Sản phẩm, Quản lý Đơn hàng |
| `POST /api/ai/analyze` | Phân tích ảnh phòng bằng Gemini Vision & lưu vào `ai_sessions` |
| `GET /api/ai/history` | Lấy các phiên tư vấn AI gần đây |
| `GET / POST /api/products` | Lọc sản phẩm công khai / Tạo sản phẩm mới (Admin) |
| `GET / PUT / DELETE /api/products/[id]` | Xem chi tiết / Cập nhật / Xóa sản phẩm (Admin) |
| `GET / POST /api/orders` | Lấy danh sách đơn (Admin) / Tạo đơn hàng mới & trừ tồn kho nguyên tử |
| `PATCH /api/orders/[id]` | Cập nhật trạng thái đơn hàng & hoàn kho nếu hủy (Admin) |
| `GET / POST / DELETE /api/admin/auth` | Kiểm tra phiên, đăng nhập & đăng xuất Admin |
| `GET /api/admin/stats` | Tổng hợp thống kê bằng MongoDB Aggregation Pipeline (Admin) |

---

## Hướng dẫn Deploy lên Vercel

1. **Mở quyền truy cập trên MongoDB Atlas:**
   - Vào **Network Access** → **Add IP Address** → chọn **Allow Access from Anywhere (`0.0.0.0/0`)** → **Confirm**.
2. **Import dự án lên Vercel:**
   - Truy cập `https://vercel.com/new` và import repository `roomify-ai` (nhánh `main`).
3. **Cấu hình Environment Variables trên Vercel:**
   - Thêm đầy đủ các biến: `MONGODB_URI`, `GEMINI_API_KEY`, `ADMIN_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
4. **Deploy:**
   - Bấm **Deploy** (hoặc chạy `vercel --prod` nếu dùng Vercel CLI). Kiểm tra luồng `/` → `/ai-design` → `/cart` → `/checkout` → `/admin` sau khi deploy xong.
