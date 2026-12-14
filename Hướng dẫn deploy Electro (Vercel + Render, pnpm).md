# Hướng dẫn deploy Electro

_Client + Admin → Vercel · Server → Render · quản lý gói bằng pnpm · cập nhật 02/12/2026_

## 1. Tổng quan kiến trúc

| Thư mục | Vai trò                                            | Nơi deploy             | Ghi chú                                |
| ------- | -------------------------------------------------- | ---------------------- | -------------------------------------- |
| client  | Trang bán hàng (React + Vite, createBrowserRouter) | Vercel                 | Static site, cần rewrite về index.html |
| admin   | Trang quản trị (React + Vite)                      | Vercel (project thứ 2) | Cùng repo, khác Root Directory         |
| server  | REST API + Socket.IO (Express 5, MongoDB)          | Render (Web Service)   | Cổng do Render cấp qua biến PORT       |

Luồng phụ thuộc: client/admin cần biết URL của server (biến VITE_\*, được nhúng lúc build), còn server cần biết URL của client/admin (CORS, cookie, redirect Google/VNPay). Vì vậy **thứ tự deploy là: Server → Client → Admin → quay lại cập nhật biến môi trường của Server**.

## 2. Sửa lỗi Vercel đang gặp

**Lỗi:** ERR_PNPM ... Headless installation requires a pnpm-lock.yaml file

**Nguyên nhân:** file .gitignore ở thư mục gốc đang chứa dòng pnpm-lock.yaml (cùng package-lock.json, yarn.lock). Vì vậy 3 file lock (client/, admin/, server/) có trên máy bạn nhưng **chưa bao giờ được push lên GitHub**. Vercel clone repo, chạy pnpm install --frozen-lockfile và không thấy lockfile nên dừng. Không phải lỗi cấu hình Vercel.

**Cách sửa:**

1. Mở .gitignore ở thư mục gốc, **xóa dòng pnpm-lock.yaml** (giữ nguyên các dòng khác; có thể giữ package-lock.json và yarn.lock để tránh lẫn trình quản lý gói).
2. Kiểm tra lockfile khớp với package.json (làm ở từng thư mục):

cd client && pnpm install --frozen-lockfile && pnpm build  
cd ../admin && pnpm install --frozen-lockfile && pnpm build  
cd ../server && pnpm install --frozen-lockfile

Nếu báo ERR_PNPM_OUTDATED_LOCKFILE, chạy pnpm install (bỏ --frozen-lockfile) để cập nhật lockfile rồi commit.

3. Commit và push:

git add .gitignore client/pnpm-lock.yaml admin/pnpm-lock.yaml server/pnpm-lock.yaml  
git commit -m "chore: commit pnpm lockfiles"  
git push

4. Trên GitHub, mở thư mục client và xác nhận thấy pnpm-lock.yaml, rồi **Redeploy** trên Vercel.

Lockfile phải được commit: nó đảm bảo Vercel/Render cài đúng phiên bản bạn đã test trên máy.

## 3. Chuẩn bị dịch vụ bên thứ ba

| Dịch vụ                    | Việc cần làm                                                                                            | Biến liên quan                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------- |
| MongoDB Atlas              | Tạo cluster, user DB. Vào **Network Access → Add IP → 0.0.0.0/0** (Render gói free không có IP cố định) | MONGO_DB                         |
| Cloudinary                 | Lấy cloud name, API key, API secret                                                                     | CLOUDINARY_\*                    |
| Gmail (OTP)                | Bật 2FA, tạo **App Password**                                                                           | EMAIL_CLIENT, EMAIL_APP_PASSWORD |
| Google OAuth               | Tạo OAuth Client (Web). Thêm Authorized redirect URI sau khi có URL Render (mục 5)                      | GOOGLE_\*                        |
| VNPay sandbox              | Lấy TMN code, hash secret                                                                               | VNPAY_\*                         |
| Gemini (chatbot, tùy chọn) | Lấy key tại AI Studio                                                                                   | GEMINI_API_KEY                   |

Tạo các chuỗi bí mật JWT bằng: openssl rand -hex 48 (chạy 3 lần cho ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, ACTION_TOKEN_SECRET).

## 4. Deploy Server lên Render

### 4.1 Thêm route health check (khuyến nghị)

Server chưa có route kiểm tra sống, và route 404 mặc định sẽ làm Render coi service lỗi. Thêm vào server/src/routes/main.router.js, **phía trên** middleware 404 cuối file:

mainRouter.get("/health", (req, res) => res.status(200).json({ ok: true }));

### 4.2 Tạo Web Service

Render Dashboard → **New → Web Service** → chọn repo untilsn/Electro.

| Mục               | Giá trị                                |
| ----------------- | -------------------------------------- |
| Branch            | main                                   |
| Root Directory    | server                                 |
| Runtime           | Node                                   |
| Build Command     | pnpm install --frozen-lockfile         |
| Start Command     | pnpm start                             |
| Health Check Path | /health                                |
| Instance type     | Free (để thử) hoặc Starter (chạy thật) |

Nếu Render báo không tìm thấy pnpm, đổi Build Command thành corepack enable && pnpm install --frozen-lockfile. server/package.json đã khai báo packageManager: pnpm@10.10.0.

### 4.3 Biến môi trường (Environment)

| Biến                                                                               | Giá trị production                                            | Ghi chú                                                        |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------- |
| NODE_VERSION                                                                       | 22                                                            | Express 5 / Mongoose 9 cần Node hiện đại                       |
| NODE_ENV                                                                           | production                                                    | **Bắt buộc.** Bật cookie Secure + SameSite=None và trust proxy |
| MONGO_DB                                                                           | chuỗi kết nối Atlas                                           | Thiếu sẽ khiến server tự thoát                                 |
| CLIENT_URL                                                                         | https://&lt;client&gt;.vercel.app                             | Không có dấu / ở cuối                                          |
| ADMIN_URL                                                                          | https://&lt;admin&gt;.vercel.app                              | Không có dấu / ở cuối                                          |
| ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, ACTION_TOKEN_SECRET                     | chuỗi ngẫu nhiên dài                                          | Thiếu 2 khóa đầu server sẽ không chạy                          |
| ACCESS_TOKEN_EXPIRES_IN / REFRESH_TOKEN_EXPIRES_IN                                 | 15m / 7d                                                      |                                                                |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET                                             | từ Google Cloud                                               |                                                                |
| GOOGLE_REDIRECT_URL                                                                | https://&lt;server&gt;.onrender.com/api/auth/google/callback  | Phải trùng từng ký tự với Google Console                       |
| EMAIL_CLIENT, EMAIL_APP_PASSWORD                                                   | Gmail + App Password                                          |                                                                |
| CLOUDINARY_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_BASE_FOLDER | theo tài khoản                                                | folder: electro                                                |
| VNPAY_TMN_CODE, VNPAY_HASH_SECRET, VNPAY_URL                                       | theo sandbox                                                  |                                                                |
| VNPAY_RETURN_URL                                                                   | https://&lt;server&gt;.onrender.com/api/payments/vnpay/return | Trỏ vào server, không phải client                              |
| CHATBOT_PROVIDER, GEMINI_API_KEY, CHATBOT_ENABLED                                  | tùy chọn                                                      | Thiếu key thì chatbot tự tắt, server vẫn chạy                  |

**Không** đặt PORT: Render tự cấp, code đã đọc process.env.PORT.

Sau khi deploy xong, mở https://&lt;server&gt;.onrender.com/health phải thấy {"ok":true}. Trong log phải có dòng Connect to database success!.

### 4.4 Tạo dữ liệu ban đầu (seed)

Gói free của Render không có Shell, nên cách đơn giản nhất là **chạy seed từ máy bạn nhưng trỏ vào database Atlas production**:

cd server  
\# tạo file .env tạm trên máy với MONGO_DB = chuỗi Atlas production (+ Cloudinary nếu seed ảnh)  
pnpm seed:admin # tạo tài khoản admin đầu tiên  
pnpm seed # danh mục, thương hiệu, sản phẩm (cần thư mục seed-assets)  
pnpm seed:coupon  
pnpm seed:blog

Sau khi đăng nhập admin lần đầu, **đổi ngay mật khẩu mặc định** (Admin12345 trong .env.example).

### 4.5 Lưu ý gói Free

Service free tự ngủ sau khoảng 15 phút không có request; request đầu tiên sau đó chậm cả chục giây và kết nối Socket.IO bị ngắt. Cách xử lý: dùng gói Starter, hoặc đặt UptimeRobot ping /health mỗi 5 phút. Bộ đếm rate-limit của chatbot nằm trong RAM nên reset mỗi lần server khởi động lại.

## 5. Deploy Client lên Vercel

### 5.1 Thêm client/vercel.json

App dùng createBrowserRouter, nên nếu không rewrite thì vào thẳng hoặc F5 tại /shop/ten-san-pham sẽ ra 404 của Vercel:

{  
"\$schema": "<https://openapi.vercel.sh/vercel.json>",  
"rewrites": \[{ "source": "/(.\*)", "destination": "/index.html" }\]  
}

Các file tĩnh trong dist vẫn được phục vụ trước, rewrite chỉ áp dụng cho đường dẫn không có file thật.

### 5.2 Cấu hình project

| Mục              | Giá trị                                |
| ---------------- | -------------------------------------- |
| Root Directory   | client                                 |
| Framework Preset | Vite                                   |
| Install Command  | pnpm install --frozen-lockfile         |
| Build Command    | pnpm build (chạy tsc -b && vite build) |
| Output Directory | dist                                   |
| Node.js Version  | 22.x (Settings → General)              |

Vite 8 cần Node từ 20.19 trở lên, nên hãy chọn Node 22 thay vì để mặc định cũ.

### 5.3 Biến môi trường

| Biến             | Giá trị                                                 |
| ---------------- | ------------------------------------------------------- |
| VITE_BACKEND_URL | https://&lt;server&gt;.onrender.com/api                 |
| VITE_SOCKET_URL  | https://&lt;server&gt;.onrender.com (**không** có /api) |

Biến VITE_\* được nhúng vào bundle lúc build, nên mỗi lần đổi giá trị phải **Redeploy**.

## 6. Deploy Admin lên Vercel

Tạo **project Vercel thứ hai** từ cùng repo với Root Directory là admin. Các thiết lập giống client, thêm file admin/vercel.json:

{  
"\$schema": "<https://openapi.vercel.sh/vercel.json>",  
"rewrites": \[{ "source": "/(.\*)", "destination": "/index.html" }\],  
"headers": \[  
{ "source": "/(.\*)", "headers": \[{ "key": "X-Robots-Tag", "value": "noindex, nofollow" }\] }  
\]  
}

Biến môi trường của admin:

| Biến             | Giá trị                                                                        |
| ---------------- | ------------------------------------------------------------------------------ |
| VITE_BACKEND_URL | https://&lt;server&gt;.onrender.com/api                                        |
| VITE_SOCKET_URL  | https://&lt;server&gt;.onrender.com                                            |
| VITE_CLIENT_URL  | https://&lt;client&gt;.vercel.app (dùng cho liên kết "xem cửa hàng" ở sidebar) |

## 7. Bước cuối: nối các phần với nhau

1. Có URL thật của client và admin, quay lại Render cập nhật CLIENT_URL và ADMIN_URL, rồi để Render redeploy.
2. Google Cloud Console → thêm https://&lt;server&gt;.onrender.com/api/auth/google/callback vào **Authorized redirect URIs**.
3. VNPay sandbox: cập nhật URL return/IPN trỏ vào server Render (đường dẫn IPN xem trong payment.router.js).
4. Nếu đổi VITE_\* ở Vercel thì Redeploy client/admin.

## 8. Cookie và CORS: điểm dễ lỗi nhất

Server đặt refresh token trong cookie httpOnly với SameSite=None; Secure khi NODE_ENV=production, và CORS chỉ cho phép đúng các origin trong CLIENT_URL, ADMIN_URL (so khớp chính xác từng ký tự).

- **Dấu / cuối URL** làm CORS từ chối và làm link redirect VNPay thành //checkout/.... Luôn nhập URL không có / cuối.
- **Preview deployment của Vercel** có URL khác nên sẽ bị CORS chặn. Chỉ test đăng nhập trên domain production, hoặc test preview ở local.
- **Cookie bên thứ ba:** \*.vercel.app và \*.onrender.com là hai site khác nhau, nên refresh token thành cookie bên thứ ba. Chrome hiện vẫn chấp nhận, nhưng Safari/iOS và một số trình duyệt có chế độ chống theo dõi có thể chặn, khiến người dùng bị đăng xuất khi tải lại trang.
- **Cách khắc phục triệt để:** dùng domain riêng, ví dụ shop.example.com, admin.example.com, api.example.com. Cùng domain gốc thì cookie trở thành first-party và hết vấn đề, không cần sửa code. Vercel và Render đều gắn custom domain miễn phí; sau khi gắn nhớ cập nhật lại CLIENT_URL, ADMIN_URL, VITE_\*, Google redirect URI và VNPay.

## 9. Kiểm tra sau deploy

- ☐ GET /health trên Render trả ok
- ☐ Client mở được, F5 ở trang /shop/... không bị 404
- ☐ Đăng ký bằng OTP gửi được email
- ☐ Đăng nhập, tải lại trang vẫn còn phiên (refresh token hoạt động)
- ☐ Đăng nhập Google chạy hết popup
- ☐ Admin đăng nhập, danh sách sản phẩm/đơn hàng tải được
- ☐ Upload ảnh lên Cloudinary từ admin
- ☐ Chat realtime giữa client và admin (Socket.IO)
- ☐ Thanh toán VNPay sandbox quay về đúng trang kết quả
- ☐ Chatbot trả lời (nếu bật)

## 10. Xử lý lỗi thường gặp

| Triệu chứng                                     | Nguyên nhân                                                        | Cách xử lý                          |
| ----------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------- |
| Headless installation requires a pnpm-lock.yaml | Lockfile bị .gitignore chặn                                        | Mục 2                               |
| ERR_PNPM_OUTDATED_LOCKFILE                      | Lockfile lệch package.json                                         | pnpm install, commit lockfile       |
| Build Vercel lỗi ở tsc -b                       | Lỗi type                                                           | Chạy pnpm build ở local để thấy lỗi |
| Trang con bị 404 khi F5                         | Thiếu vercel.json                                                  | Mục 5.1                             |
| Origin không được phép                          | CLIENT_URL/ADMIN_URL sai hoặc có / cuối                            | Sửa trên Render                     |
| Đăng nhập xong reload bị văng                   | Thiếu NODE_ENV=production, hoặc trình duyệt chặn cookie bên thứ ba | Mục 8                               |
| Server Render tự thoát lúc khởi động            | Thiếu MONGO_DB hoặc JWT secret, hoặc Atlas chặn IP                 | Xem log, mục 3                      |
| Socket không kết nối                            | VITE_SOCKET_URL có /api, hoặc server đang ngủ                      | Mục 5.3, 4.5                        |
| redirect_uri_mismatch (Google)                  | URI không trùng                                                    | Mục 7 bước 2                        |
| Đổi biến VITE_\* mà không có tác dụng           | Biến được nhúng lúc build                                          | Redeploy                            |

## 11. Bảo mật trước khi mở cho người dùng thật

- Không commit file .env (đã được .gitignore chặn, giữ nguyên). Nếu từng lỡ push khóa bí mật, hãy đổi khóa đó.
- Đổi mật khẩu admin mặc định ngay sau seed:admin.
- Dùng khóa JWT riêng cho production, khác với local.
- Khi chuyển VNPay sang môi trường thật, thay VNPAY_URL và thông tin merchant tương ứng.