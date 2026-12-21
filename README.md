# Roomify AI — Ứng dụng AI Tư vấn & Cải tạo Không gian Phòng

**Roomify AI** là ứng dụng web AI tư vấn & cải tạo không gian phòng từ ảnh thực tế theo ngân sách và đặt mua đồ decor. Dự án được xây dựng trên **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **MongoDB Atlas (Mongoose 8)** và **Google Gemini Vision (`@google/genai`)**.

Người dùng chỉ cần tải lên bức ảnh căn phòng hiện tại, chọn phong cách yêu thích và mức ngân sách tối đa — AI sẽ đánh giá hiện trạng phòng, đề xuất giải pháp bố trí và tự động chọn ra combo đồ decor có sẵn trong kho với tổng giá trị luôn ≤ ngân sách để thêm vào giỏ và đặt mua ngay.

---

## Tính năng chính

- **Trang chủ (`/`)**:
  - Hero giới thiệu quy trình 3 bước cải tạo không gian với AI.
  - Lưới sản phẩm decor nổi bật (`FeaturedProductsGrid`) truy vấn trực tiếp các sản phẩm còn hàng từ MongoDB.
  - Phần tóm tắt 3 kỹ thuật NoSQL cốt lõi, kèm trang xử lý lỗi (`error.tsx`) và trang không tìm thấy (`not-found.tsx`).
- **AI Thiết kế Phòng (`/ai-design`)**:
  - Kéo thả hoặc chọn ảnh phòng (JPG, PNG, WebP) với cơ chế tự động nén ảnh phía client qua HTML Canvas (kích thước tối đa `1024px`, chất lượng JPEG `0.78`) trước khi gửi lên server.
  - Chọn ngân sách tối đa (tối thiểu `100.000₫`), phong cách (`Minimalist`, `Vintage`, `Bắc Âu`, `Hiện đại`, `Japandi`, `Boho`) và ghi chú thêm.
  - Gemini Vision trả về **Structured JSON Output** gồm nhận xét hiện trạng (`roomAssessment`), điểm số từ 1–10 (`score`), 3–4 gợi ý cải tạo (`improvementTips`) và combo 2–5 sản phẩm từ kho có tổng tiền luôn ≤ ngân sách.
  - Hỗ trợ nút **"Thêm tất cả combo vào giỏ hàng"** và danh sách **Lịch sử tư vấn AI gần đây** lưu trực tiếp trên MongoDB.
- **Cửa hàng Decor (`/products`)**:
  - 8 danh mục sản phẩm: `Đèn`, `Thảm`, `Kệ`, `Tranh`, `Cây cảnh`, `Gương`, `Gối & Chăn`, `Bàn ghế`.
  - Lọc theo danh mục, phong cách, khoảng giá, tìm kiếm theo tên/mô tả, sắp xếp và mở Modal chi tiết hiển thị các thông số động (`attributes`) riêng của từng loại đồ decor.
- **Giỏ hàng (`/cart`) & Thanh toán (`/checkout`)**:
  - `CartContext` đồng bộ giỏ hàng qua `localStorage`.
  - Hỗ trợ đặt hàng dạng Guest không cần đăng nhập với 2 phương thức thanh toán: **COD** và **VietQR**.
  - Trừ tồn kho nguyên tử theo điều kiện (`stock >= quantity`) kèm cơ chế rollback bù trừ khi có xung đột tồn kho và tự động sinh mã đơn `RMF-YYYYMMDD-XXXX`.
- **Quản trị (`/admin`)**:
  - Đăng nhập bảo mật bằng cookie `httpOnly` ký `HMAC-SHA256` (`roomify_admin_session`, thời hạn 7 ngày).
  - Giao diện 3 tab: **Thống kê (MongoDB Aggregation)**, **Quản lý Sản phẩm** (CRUD sản phẩm kèm nhập `attributes` key-value động) và **Quản lý Đơn hàng** (lọc theo trạng thái, cập nhật `PENDING` / `CONFIRMED` / `SHIPPING` / `COMPLETED` / `CANCELLED`, tự động hoàn tồn kho khi hủy đơn).

---

## Tech Stack

- **Framework:** Next.js 15.3 (App Router), React 19, TypeScript 5.8
- **Styling & UI:** Tailwind CSS v4, Lucide React, `clsx`, `tailwind-merge`
- **Database & ODM:** MongoDB Atlas, Mongoose 8
- **AI Multimodal:** Google Gemini API (`@google/genai`) với Structured JSON Output (hỗ trợ cấu hình `GEMINI_MODEL` và chuỗi fallback `gemini-3.8-flash` → `gemini-flash-latest` → `gemini-2.5-flash`)
- **Tooling:** ESLint 9, `tsx`, `dotenv`

---

## Kiến trúc MongoDB NoSQL

Hệ thống sử dụng **4 collections** (`products`, `ai_sessions`, `orders`, `users`), thể hiện rõ 3 kỹ thuật trọng tâm của cơ sở dữ liệu NoSQL:

### 1. Polymorphic Schema (`products.attributes`)
Trường `attributes` trong collection `products` sử dụng kiểu `Schema.Types.Mixed` để lưu thuộc tính chuyên biệt của từng loại sản phẩm decor trong cùng một collection thay vì tách nhiều bảng phụ:
- **Đèn:** `congSuat`, `nhietDoMau`, `coDimmer`, `chatLieu` / `chieuCaoCm`
- **Thảm:** `kichThuoc`, `chatLieu`, `doDayMm`, `chongTruot`
- **Kệ:** `soTang`, `taiTrongKg`, `tuLapRap`, `kichThuoc`
- **Tranh:** `chatLieuKhung`, `inCanvas`, `soTam`, `kichThuoc`
- **Cây cảnh:** `chieuCaoCm`, `loaiChau`, `tanSuatTuoi`, `uaBongRam`
- **Gương:** `kieuDang`, `chatLieuVien`, `chongVo`, `kichThuoc`
- **Gối & Chăn:** `soLuongTrongBo`, `thaoVoGiatDuoc`, `chatLieu`, `kichThuoc`
- **Bàn ghế:** `mauSac`, `taiTrongKg`, `chatLieu`, `kichThuoc`

### 2. Embedded Documents (`orders` & `ai_sessions`)
- **`orders`**: Nhúng trực tiếp `customerInfo` (`fullName`, `phone`, `address`, `note`) và mảng snapshot `items` (`productId`, `name`, `price`, `quantity`, `imageUrl`) vào mỗi đơn hàng. Giá và thông tin sản phẩm lúc mua được bảo toàn ngay cả khi Admin chỉnh sửa sản phẩm về sau.
- **`ai_sessions`**: Nhúng trực tiếp `aiAnalysis` (`roomAssessment`, `score`, `improvementTips`) và mảng snapshot `recommendedProducts` (`productId`, `name`, `category`, `style`, `price`, `imageUrl`, `reason`) để hiển thị lịch sử tư vấn trong 1 lần truy vấn mà không cần `$lookup`.

### 3. Indexing & Aggregation Pipeline
- **Indexes đã cấu hình:**
  - `products`: `{ category: 1, style: 1, price: 1 }`, `{ price: 1 }`, `{ style: 1 }`, `{ name: "text" }`
  - `ai_sessions`: `{ style: 1 }`, `{ createdAt: -1 }`
  - `orders`: `{ orderCode: 1 }` (`unique`), `{ status: 1, createdAt: -1 }`, `{ createdAt: -1 }`
  - `users`: `{ email: 1 }` (`unique`)
- **Aggregation Pipeline (`GET /api/admin/stats`):**
  - **Doanh thu & số đơn theo trạng thái:** `$group` theo `$status`, `$sum` và `$sort`.
  - **Top 5 sản phẩm bán chạy nhất:** `$match` (loại `CANCELLED`) → `$unwind` mảng embedded `$items` → `$group` tính tổng số lượng bán & doanh thu → `$sort` → `$limit: 5`.
  - **Phong cách AI phổ biến:** `$group` trên `ai_sessions` theo `$style` tính số phiên, `$avg` ngân sách, tổng giá gợi ý TB & điểm phòng TB → `$sort`.
  - **Tồn kho & giá trung bình theo danh mục:** `$group` trên `products` theo `$category` tính số lượng sản phẩm, tổng `stock`, `$avg` giá → `$sort`.

---

## Cấu trúc thư mục

```text
roomify-ai/
├── scripts/
│   └── seed.ts                 # Script nạp 28 sản phẩm mẫu (8 danh mục) & tài khoản Admin
├── src/
│   ├── app/
│   │   ├── admin/              # Trang quản trị (/admin)
│   │   ├── ai-design/          # Trang AI tư vấn phòng (/ai-design)
│   │   ├── api/
│   │   │   ├── admin/          # auth/route.ts, stats/route.ts
│   │   │   ├── ai/             # analyze/route.ts, history/route.ts
│   │   │   ├── orders/         # route.ts, [id]/route.ts
│   │   │   └── products/       # route.ts, [id]/route.ts
│   │   ├── cart/               # Trang giỏ hàng (/cart)
│   │   ├── checkout/           # Trang thanh toán (/checkout)
│   │   ├── products/           # Cửa hàng decor (/products)
│   │   ├── error.tsx           # Error boundary toàn cục
│   │   ├── layout.tsx          # Root layout, CartProvider, Navbar & Footer
│   │   ├── not-found.tsx       # Trang 404
│   │   └── page.tsx            # Trang chủ (/)
│   ├── components/
│   │   ├── admin/              # StatsTab.tsx, ProductsTab.tsx, OrdersTab.tsx
│   │   ├── AIResultView.tsx    # Hiển thị kết quả phân tích & combo gợi ý
│   │   ├── AIUploadForm.tsx    # Upload/nén ảnh, chọn ngân sách & phong cách
│   │   ├── FeaturedProductsGrid.tsx
│   │   ├── Footer.tsx
│   │   └── Navbar.tsx
│   ├── context/
│   │   └── CartContext.tsx     # Quản lý giỏ hàng đồng bộ localStorage
│   ├── lib/
│   │   ├── admin-auth.ts       # Ký & xác thực token HMAC-SHA256
│   │   ├── format.ts           # Định dạng tiền tệ/ngày giờ phía client
│   │   ├── gemini.ts           # Cấu hình Gemini Vision & Structured JSON Schema
│   │   ├── mongodb.ts          # Kết nối MongoDB có cache connection
│   │   ├── serializers.ts      # Chuẩn hóa DTO & validate payload
│   │   └── utils.ts            # Tiện ích chung & hash/verify mật khẩu
│   ├── models/
│   │   ├── AISession.ts
│   │   ├── Order.ts
│   │   ├── Product.ts
│   │   └── User.ts
│   └── types/
│       ├── admin.ts
│       ├── ai.ts
│       └── store.ts
├── .env.example
└── package.json
```

---

## Cài đặt & Chạy Local

### Yêu cầu môi trường
- **Node.js** 18+ (khuyến nghị Node.js 20+) và **npm**
- Chuỗi kết nối **MongoDB** (MongoDB Atlas hoặc MongoDB local)
- **Google Gemini API Key** (tạo tại Google AI Studio cho tính năng `/ai-design`)

### 1. Clone repository & cài đặt dependencies
```bash
git clone https://github.com/NguyenMTue/roomify-ai.git
cd roomify-ai
npm install
```

### 2. Cấu hình biến môi trường
Tạo file `.env.local` từ `.env.example`:

- **PowerShell (Windows):**
  ```powershell
  Copy-Item .env.example .env.local
  ```
- **Bash (macOS / Linux / Git Bash):**
  ```bash
  cp .env.example .env.local
  ```

Cập nhật các biến môi trường trong `.env.local`:

| Biến môi trường | Bắt buộc | Mô tả |
| :--- | :--- | :--- |
| `MONGODB_URI` | Có | Chuỗi kết nối MongoDB Atlas hoặc local |
| `GEMINI_API_KEY` | Có (cho `/ai-design`) | API key của Google Gemini Vision |
| `GEMINI_MODEL` | Không | Ghi đè model Gemini mặc định (nếu bỏ trống sẽ fallback theo thứ tự `gemini-3.8-flash` → `gemini-flash-latest` → `gemini-2.5-flash`) |
| `ADMIN_SECRET` | Có | Chuỗi bí mật để ký cookie phiên Admin (`HMAC-SHA256`). **Bắt buộc thay đổi** khỏi giá trị mẫu `change_this_to_a_strong_random_secret` |
| `ADMIN_EMAIL` | Không | Email đăng nhập Admin mặc định khi seed (`admin@roomify.ai`) |
| `ADMIN_PASSWORD` | Không | Mật khẩu Admin mặc định khi seed (`admin123`) |

Ví dụ file `.env.local`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/roomify-ai?retryWrites=true&w=majority
GEMINI_API_KEY=your_gemini_api_key_here
# GEMINI_MODEL=gemini-2.5-flash
ADMIN_SECRET=replace_with_a_strong_random_secret_string
ADMIN_EMAIL=admin@roomify.ai
ADMIN_PASSWORD=admin123
```

### 3. Nạp dữ liệu mẫu (Seed)
Chạy lệnh sau để nạp sẵn **28 sản phẩm decor** trải đều 8 danh mục và tạo tài khoản Admin mặc định trong MongoDB:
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
| `/` | Trang chủ giới thiệu quy trình AI, sản phẩm nổi bật & kiến trúc NoSQL |
| `/ai-design` | Tải ảnh phòng, nhận phân tích Gemini Vision & thêm cả combo vào giỏ |
| `/products` | Cửa hàng decor, lọc đa tiêu chí & xem thuộc tính động trong Modal |
| `/cart` | Quản lý giỏ hàng lưu trên `localStorage` |
| `/checkout` | Đặt hàng Guest (`COD` / `VIETQR`), sinh mã đơn hàng `RMF-YYYYMMDD-XXXX` |
| `/admin` | Đăng nhập & 3 tab: Thống kê Aggregation, Quản lý Sản phẩm, Quản lý Đơn hàng |
| `POST /api/ai/analyze` | Phân tích ảnh phòng bằng Gemini Vision, chọn combo ≤ ngân sách & lưu vào `ai_sessions` |
| `GET /api/ai/history` | Lấy danh sách các phiên tư vấn AI gần đây từ `ai_sessions` |
| `GET / POST /api/products` | Lọc & tìm kiếm sản phẩm công khai / Tạo sản phẩm mới (Admin) |
| `GET / PUT / DELETE /api/products/[id]` | Xem chi tiết / Cập nhật / Xóa sản phẩm (Admin) |
| `GET / POST /api/orders` | Lấy danh sách đơn (Admin) / Tạo đơn hàng mới & trừ tồn kho nguyên tử |
| `PATCH /api/orders/[id]` | Cập nhật trạng thái đơn hàng & tự động hoàn kho nếu chuyển sang `CANCELLED` (Admin) |
| `GET / POST / DELETE /api/admin/auth` | Kiểm tra phiên, đăng nhập & đăng xuất tài khoản Admin |
| `GET /api/admin/stats` | Tổng hợp thống kê doanh thu, top sản phẩm, phong cách AI & tồn kho bằng MongoDB Aggregation Pipeline (Admin) |

---

## Luồng Demo nhanh

1. **Trang chủ (`/`):** Kiểm tra danh sách sản phẩm nổi bật lấy trực tiếp từ MongoDB và bấm thêm giỏ nhanh.
2. **AI Thiết kế Phòng (`/ai-design`):** Tải 1 ảnh phòng bất kỳ, chọn ngân sách (VD: `2.000.000₫`) và phong cách, chờ AI trả về đánh giá + combo sản phẩm, sau đó bấm **"Thêm tất cả combo vào giỏ hàng"**.
3. **Cửa hàng Decor (`/products`):** Thử lọc theo danh mục/phong cách/khoảng giá và mở chi tiết một sản phẩm bất kỳ để quan sát các trường `attributes` khác nhau giữa *Đèn*, *Thảm*, *Kệ*, *Cây cảnh*...
4. **Giỏ hàng & Thanh toán (`/cart` → `/checkout`):** Điều chỉnh số lượng, điền thông tin người nhận, chọn `COD` hoặc `VIETQR` và xác nhận đặt hàng để nhận mã đơn `RMF-YYYYMMDD-XXXX`.
5. **Quản trị (`/admin`):** Đăng nhập bằng tài khoản Admin đã cấu hình, kiểm tra số liệu MongoDB Aggregation tại tab **Thống kê**, thêm/sửa thuộc tính động ở tab **Quản lý Sản phẩm** và cập nhật trạng thái đơn hàng vừa tạo ở tab **Quản lý Đơn hàng**.
