# ⚡ Electro – Website Thương mại điện tử Thiết bị công nghệ

Electro là ứng dụng thương mại điện tử full-stack chuyên bán **điện thoại, laptop, tai nghe, bàn phím và chuột máy tính**. Dự án gồm trang cửa hàng cho khách hàng, trang quản trị cho admin và REST API phía server.

> 🌐 **Demo:** `<link demo nếu có>` · 🎥 **Video:** `<link video nếu có>`

## 📸 Ảnh minh họa

| Trang Shop | Chi tiết sản phẩm |
| :---: | :---: |
| ![Shop](docs/screenshots/shop.png) | ![Product](docs/screenshots/product-detail.png) |
| **Tài khoản** | **Admin – Danh mục** |
| ![Account](docs/screenshots/account.png) | ![Admin](docs/screenshots/admin-categories.png) |

## ✨ Tính năng

### Khách hàng (Client)
- Trang **Shop** với bộ lọc ở sidebar: danh mục, thương hiệu, khoảng giá và thông số kỹ thuật động theo danh mục (pin, độ phân giải, hệ điều hành...)
- **Active Filters** dạng chip kèm nút "Clear all"; trạng thái lọc lưu trên URL nên có thể chia sẻ link
- **Chi tiết sản phẩm** (`/shop/:slug`): chọn biến thể (màu, dung lượng...), tab Đánh giá / Thông số kỹ thuật / Chính sách
- **Tài khoản** (`/profile`): cập nhật thông tin cá nhân, địa chỉ (tỉnh/phường theo API đơn vị hành chính Việt Nam), tải ảnh đại diện lên Cloudinary, đổi mật khẩu
- Đăng nhập bằng email/mật khẩu và **Google OAuth 2.0**
- **Chatbot AI** tư vấn sản phẩm

### Quản trị (Admin)
- Quản lý **danh mục**: bảng dữ liệu có sắp xếp, chọn nhiều dòng, phân trang 10/20/30, xuất dữ liệu
- Quản lý **mã giảm giá** (coupon)
- Các trang thêm/sửa là trang riêng (không dùng modal), hành động rủi ro có hộp thoại cảnh báo

### Backend
- Thiết kế **Product – ProductVariant**: mỗi sản phẩm có ít nhất một biến thể; giá, giảm giá và tồn kho nằm ở biến thể
- Thuộc tính kỹ thuật động theo danh mục, được validate khi tạo sản phẩm
- JWT: access token (Bearer header) + refresh token (HttpOnly cookie)

## 🛠️ Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Client | React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui |
| Admin | React, Vite, `@tanstack/react-table` |
| Server | Node.js (ESM), Express 5, Mongoose 9, Joi |
| Database | MongoDB |
| Auth | JWT, Passport (Google OAuth 2.0) |
| Lưu trữ ảnh | Cloudinary |
| Khác | pnpm, Postman |

## 📁 Cấu trúc thư mục

```
electro/
├── client/    # Giao diện khách hàng (http://localhost:3000)
├── admin/     # Trang quản trị (http://localhost:4000)
└── server/    # REST API (http://localhost:5000)
    └── src/
        ├── models/
        ├── validators/
        ├── services/
        ├── controllers/
        └── routes/
```

## 🚀 Cài đặt và chạy dự án

### Yêu cầu
- Node.js >= 20
- pnpm
- MongoDB (local hoặc MongoDB Atlas)
- Tài khoản Cloudinary và Google Cloud (OAuth Client)

### 1. Clone project

```bash
git clone https://github.com/<username>/electro.git
cd electro
```

### 2. Cấu hình biến môi trường

Tạo file `.env` trong từng thư mục dựa trên file `.env.example`.

**`server/.env`**

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/electro

# JWT
ACCESS_TOKEN_SECRET=<chuoi-bi-mat>
REFRESH_TOKEN_SECRET=<chuoi-bi-mat-khac>

# URL các ứng dụng
CLIENT_URL=http://localhost:3000
ADMIN_URL=http://localhost:4000

# Google OAuth
GOOGLE_CLIENT_ID=<google-client-id>
GOOGLE_CLIENT_SECRET=<google-client-secret>

# Cloudinary
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

# Chatbot AI (điều chỉnh theo nhà cung cấp bạn dùng)
AI_API_KEY=<api-key>
```

**`client/.env` và `admin/.env`**

```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ Không commit file `.env`. Chỉ commit `.env.example` với giá trị rỗng.

### 3. Cấu hình Google OAuth

Trong [Google Cloud Console](https://console.cloud.google.com/apis/credentials), tạo **OAuth Client ID (Web application)** với:

- **Authorized JavaScript origins:** `http://localhost:3000`, `http://localhost:4000`
- **Authorized redirect URIs:** `http://localhost:5000/api/auth/google/callback`

### 4. Cài đặt và chạy

```bash
# Server
cd server
pnpm install
pnpm seed        # (tuỳ chọn) tạo dữ liệu mẫu và tài khoản demo
pnpm dev

# Client (terminal mới)
cd client
pnpm install
pnpm dev

# Admin (terminal mới)
cd admin
pnpm install
pnpm dev
```

| Ứng dụng | URL |
| --- | --- |
| Client | http://localhost:3000 |
| Admin | http://localhost:4000 |
| API | http://localhost:5000/api |

## 🔑 Tài khoản demo

> Chỉ dùng để thử nghiệm. Tài khoản được tạo bởi `pnpm seed`.

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Khách hàng | `<user@example.com>` | `<mat-khau-demo>` |
| Quản trị viên | `<admin@example.com>` | `<mat-khau-demo>` |

## 🔌 API

Mọi response có dạng:

```json
{ "success": true, "message": "...", "data": {} }
```

| Nhóm | Endpoint (ví dụ) |
| --- | --- |
| Auth | `POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/auth/google/:clientType` |
| Category / Brand | `GET/POST/PUT/DELETE /api/categories`, `/api/brands` |
| Product | `GET /api/products`, `GET /api/products/:slug` |
| Coupon | `GET/POST/PUT/DELETE /api/coupons` |
| User | `GET/PUT /api/users/me` |

Bộ sưu tập Postman: `<link Postman workspace>`

## 🗺️ Lộ trình phát triển

- [x] CRUD danh mục, thương hiệu, sản phẩm, biến thể
- [x] Trang Shop, chi tiết sản phẩm, tài khoản
- [x] Quản lý danh mục và mã giảm giá (admin)
- [x] Chatbot AI tư vấn
- [ ] Giỏ hàng và đặt hàng
- [ ] Thanh toán online
- [ ] Đánh giá sản phẩm hoàn chỉnh

## 👤 Tác giả

**<Tên của bạn>** – <email hoặc link GitHub/LinkedIn>

## 📄 License

Dự án phục vụ mục đích học tập. Phát hành theo giấy phép [MIT](LICENSE).
