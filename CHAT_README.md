# Chat realtime Electro Support (Socket.IO)

## Cài đặt
- Server: không có package mới (`socket.io` đã có sẵn trong package.json). Chỉ cần `pnpm install` nếu chưa cài.
- Client: `pnpm add socket.io-client` (đã thêm vào package.json, cần cập nhật lockfile)
- Admin : `pnpm add socket.io-client`

## .env
- server/.env: `PORT=5000`, `CLIENT_URL=http://localhost:3000`, `ADMIN_URL=http://localhost:4000` (đã có trong .env.example)
- client/.env và admin/.env:
  ```
  VITE_BACKEND_URL=http://localhost:5000/api
  VITE_SOCKET_URL=http://localhost:5000
  ```
  (admin giữ thêm `VITE_CLIENT_URL=http://localhost:3000`)

## Chạy & kiểm tra
1. `pnpm seed:admin` (nếu chưa có admin) rồi chạy server (`pnpm dev`), client (:3000), admin (:4000).
2. Mở client, đăng nhập bằng tài khoản user -> bấm nút chat tròn góc phải dưới, gửi tin.
3. Mở admin (cửa sổ/ trình duyệt khác) -> menu "Tin nhắn": thấy conversation, badge chưa đọc, toast tin mới.
4. Admin trả lời -> client nhận ngay, tên hiển thị "Electro Support"; dấu "Đã xem" cập nhật khi user mở hộp chat.
5. Mở 2 admin cùng một conversation: tin của admin này hiện ngay bên admin kia (kèm tên admin gửi).
6. Admin bấm "Đóng" -> client hiện thông báo đã đóng; user nhắn lại sẽ tự mở lại.
7. /profile/account -> mục "Lịch sử trò chuyện".

## REST (gửi tin chỉ qua Socket)
User (`/api/conversations`): GET/POST `/me`, GET `/me/messages?before&limit`, PATCH `/me/read`
Admin (`/api/admin/conversations`): GET `/` (search, status, unreadOnly, page, limit), GET `/unread-summary`,
GET `/:id`, GET `/:id/messages`, PATCH `/:id/read`, PATCH `/:id/status` {status: open|closed}

## Socket events
Client->server: `conversation:join`, `conversation:leave` (admin), `message:send`, `auth:refresh`
Server->client: `message:new`, `messages:read`, `conversation:updated`, `support:presence`, `presence:user`
