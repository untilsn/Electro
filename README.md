# Electro

Website thương mại điện tử đồ công nghệ gồm 3 phần độc lập:

| Thư mục  | Vai trò                                   | Công nghệ                          | Cổng |
| -------- | ----------------------------------------- | ---------------------------------- | ---- |
| `server` | REST API + chat realtime (Socket.IO)      | Node.js, Express 5, MongoDB        | 5000 |
| `client` | Trang bán hàng cho khách                  | React, Vite, Redux, TanStack Query | 3000 |
| `admin`  | Trang quản trị                            | React, Vite, Redux, TanStack Query | 4000 |

## Chạy dự án

```bash
# 1. Server
cd server
cp .env.example .env      # điền MONGO_DB và các khóa JWT (xem ghi chú trong file)
pnpm install
pnpm seed:admin           # tạo tài khoản admin đầu tiên
pnpm dev

# 2. Client (cổng 3000)
cd client
cp .env.example .env
pnpm install
pnpm dev

# 3. Admin (cổng 4000)
cd admin
cp .env.example .env
pnpm install
pnpm dev
```

Dữ liệu mẫu (tùy chọn): `pnpm seed` (danh mục, thương hiệu, sản phẩm), `pnpm seed:coupon`, `pnpm seed:blog`, `pnpm seed:demo`.

## Cấu trúc code

Mọi mã nguồn nằm trong `src/` của từng phần.

**Server** (`server/src`)
- `routes/main.router.js`: nơi DUY NHẤT gắn tất cả route. Quy ước: `/api/<tài-nguyên>` cho client, `/api/admin/<tài-nguyên>` cho admin.
- `routes/modules/*.router.js`: mỗi tài nguyên một file, export `xxxRouter` (client) và `adminXxxRouter` (admin).
- `controllers` → `services` → `models`; `validators` (Joi) và `middlewares` dùng chung.
- `socket/`: Socket.IO gắn vào cùng HTTP server trong `server.js`. Xem `CHAT_README.md`.

**Client / Admin** (`client/src`, `admin/src`)
- `api/endpoints.ts`: nơi DUY NHẤT khai báo đường dẫn API; các file `api/*Api.ts` chỉ import từ đây.
- `routers/paths.ts`: đường dẫn trang trên giao diện; `routers/index.tsx`: bảng route.
- `hooks/` (TanStack Query), `redux/` (trạng thái phiên đăng nhập, giỏ hàng, wishlist, chat), `lib/axios.ts` (tự gắn token và refresh khi 401).

## Kiểm tra trước khi commit

```bash
cd client && pnpm typecheck && pnpm lint
cd admin  && pnpm typecheck && pnpm lint
```

## Còn dùng dữ liệu mẫu

- Dashboard admin (`admin/src/api/dashboardApi.ts`) đang trả dữ liệu giả; server chưa có endpoint `/api/admin/dashboard/stats`.
- Trang "Kiểm duyệt đánh giá" của admin (`pages/reviews`) mới là placeholder, chưa gắn vào router vì server chưa có API admin cho đánh giá.
