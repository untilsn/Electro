# AI Chatbot tư vấn sản phẩm (Electro)

Trợ lý AI nổi ở góc phải màn hình **client** (nút tròn tối màu, nằm ngay trên nút chat với nhân viên). Khách hỏi bằng tiếng Việt, trợ lý trả lời **chữ chạy dần** và hiện **thẻ sản phẩm** (ảnh, giá, còn hàng) bấm vào là sang trang chi tiết.

- **Mặc định dùng Google Gemini (gói miễn phí của Google AI Studio)** – không cần thẻ thanh toán, phù hợp dự án học tập / CV / portfolio.
- Cũng hỗ trợ **Claude (Anthropic, trả phí)**: đổi bằng một biến `CHATBOT_PROVIDER` trong `.env`, không phải sửa code.
- Khách **chưa đăng nhập** vẫn dùng được. Đăng nhập thì hỏi thêm được **đơn hàng của chính mình**.
- Không cần thêm database, không cần cài thêm gì ở `client` và `admin`.

---

## 1. Chatbot làm được / không làm được

| Làm được | Không làm được (cố ý) |
| --- | --- |
| Gợi ý sản phẩm theo nhu cầu + ngân sách, lọc theo danh mục / hãng / giá / thông số | Thêm vào giỏ, đặt hàng, hủy đơn, sửa dữ liệu (chỉ **đọc**) |
| So sánh 2–4 sản phẩm, xem chi tiết, thông số, các phiên bản, tồn kho | Xem đơn của người khác, dữ liệu khách hàng, giá vốn |
| Xem điểm đánh giá và vài nhận xét mới nhất | Nói về sản phẩm đã ẩn / hết bán |
| Mã giảm giá đang phát, phí ship, thanh toán, đổi trả, bảo hành | Trả lời lan man ngoài lĩnh vực mua sắm công nghệ |
| Tra đơn hàng của chính khách (cần đăng nhập) | |

Giá, tồn kho, thông số, mã giảm giá, trạng thái đơn đều lấy **trực tiếp từ database qua công cụ (tool)**, AI không được tự bịa.

---

## 2. Kiến trúc

```
Client (React)                       Server (Express)                         AI (Gemini | Claude)
──────────────                       ────────────────                         ────────────────────
ChatbotWidget ─ POST /api/chatbot/stream ─►  rate limit (phút + ngày / IP)
  useChatbot                                 optionalAuthenticate (khách / user)
  chatbotApi (fetch + SSE)                   validate (Joi)
        ▲                                    runChatbot()  ◄── vòng lặp ──────────►  llm/<provider>
        │  data: {"type":"delta",...}         │  gọi AI (stream)
        └─────────────────────────────────────│  AI muốn tra cứu? → chạy tool
          delta | status | products | done    │  (search_products, get_product_details,
                                              │   compare_products, get_product_reviews,
                                              │   get_catalog_overview, get_active_coupons,
                                              │   lookup_my_orders*)  → gửi kết quả lại AI
                                              ▼  lặp tới khi AI trả lời xong
                                          Services có sẵn (product / coupon / order / review)
                                          → MongoDB                      * chỉ khi đã đăng nhập
```

Điểm quan trọng:

- **API key chỉ nằm ở server.** Client không bao giờ thấy key.
- **Hai nhà cung cấp, một vòng lặp chung.** `services/llm/gemini.provider.js` và `anthropic.provider.js` cùng một giao diện; `chatbot.service.js`, các tool, prompt, controller, client đều không biết đang dùng hãng nào.
- **Server không lưu hội thoại.** Client gửi lại lịch sử mỗi lượt (server chỉ lấy 12 tin gần nhất để tiết kiệm hạn mức). Client lưu hội thoại trong `sessionStorage` của tab, tách riêng theo tài khoản.
- Các tool **tái sử dụng service có sẵn** (`getPublicProducts`, `getPublicCoupons`, `getMyOrders`...), nên áp đúng điều kiện "đang bán" như trang shop.
- Thẻ sản phẩm: AI ghi `[[product:slug]]` trên một dòng riêng, client đổi thành thẻ (chỉ hiện sản phẩm AI thực sự nhắc tới).

---

## 3. Chọn nhà cung cấp AI và lấy API key

| | **Gemini (mặc định)** | Claude |
| --- | --- | --- |
| Chi phí | Có **gói miễn phí** (không cần thẻ) | Trả theo mức dùng, phải nạp tiền |
| Biến cần đặt | `GEMINI_API_KEY` | `CHATBOT_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` |
| Model mặc định | `gemini-3.5-flash-lite` | `claude-haiku-5-5` |
| Lấy key | <https://aistudio.google.com/apikey> | <https://console.anthropic.com/settings/keys> |

### Lấy key Gemini miễn phí

1. Vào <https://aistudio.google.com/apikey>, đăng nhập bằng tài khoản Google.
2. Bấm **Create API key** (chọn / tạo một project) → copy key.
3. Dán vào `server/.env` ở bước cài đặt bên dưới.

> **Đừng nhầm** với `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` đang có trong `.env`: đó là đăng nhập Google (OAuth), hoàn toàn khác với key Gemini.

### Những điều cần biết về gói miễn phí của Gemini

- **Hạn mức nhỏ và khác nhau theo từng model** (số request / phút, token / phút, request / ngày; tính theo **project**, không theo key; hạn mức ngày reset lúc nửa đêm giờ Pacific). Con số cụ thể có thể đổi nên hãy xem hạn mức thật của bạn tại <https://aistudio.google.com/rate-limit>. Google ghi rõ không đảm bảo con số.
- **Một câu hỏi của khách có thể tốn 1–4 request** (AI gọi công cụ tra cứu rồi mới trả lời). Vì vậy mặc định mình để giới hạn thấp (`8` tin / phút / IP, `60` tin / ngày / IP) để khỏi cạn hạn mức khi có nhiều người thử.
- Hết hạn mức thì chatbot báo _"Trợ lý AI đang quá tải..."_ rồi tự dùng lại được khi hạn mức hồi.
- **Quyền riêng tư:** ở gói miễn phí, Google **có thể dùng nội dung gửi lên để cải thiện sản phẩm của họ** (gói trả phí thì không). Hợp lý cho demo / portfolio với **dữ liệu giả**. Nếu sau này chạy với **khách hàng thật** (đặc biệt tính năng tra đơn hàng) thì nên bật billing / chuyển sang gói trả phí hoặc tắt chatbot. Chatbot đã được thiết kế để gửi ít dữ liệu cá nhân nhất có thể (không gửi tên khách, chỉ gửi dữ liệu đơn hàng khi khách tự hỏi về đơn).
- **Tên model thay đổi nhanh** (model cũ bị ngừng, model mới ra). Nếu gặp lỗi 404 về model hoặc muốn đổi: mở <https://aistudio.google.com/rate-limit> xem model nào đang có hạn mức free, rồi đặt `CHATBOT_MODEL=` tương ứng (vd `gemini-3.6-flash`, `gemini-2.5-flash`). Model "flash-lite" nhẹ và hạn mức rộng hơn nhưng tư vấn kém tinh tế hơn model "flash".

> **Tuyệt đối không** commit key lên Git, không dán vào code client, không gửi qua chat/ảnh chụp màn hình. Nếu lộ key: vào trang quản lý key xóa và tạo key mới ngay. (`.env` đã nằm trong `.gitignore` ở thư mục gốc.)

---

## 4. Cài đặt

### Server

```bash
cd server
pnpm install          # đã có sẵn @google/genai và @anthropic-ai/sdk trong package.json
```

Mở `server/.env` (tạo từ `.env.example` nếu chưa có) và thêm:

```env
CHATBOT_PROVIDER=gemini
GEMINI_API_KEY=AIzaSy...
```

Các biến còn lại là tùy chọn (đã có giá trị mặc định), xem mục 5. Sau khi sửa `.env` phải **khởi động lại server**. Khi server khởi động sẽ in một dòng cho biết trạng thái:

```
Chatbot AI đang BẬT – nhà cung cấp: gemini, model: gemini-3.5-flash-lite
```

(hoặc `Chatbot AI đang TẮT - thiếu GEMINI_API_KEY trong server/.env`).

### Client và Admin

Không cần cài gì thêm. `client/.env` giữ nguyên:

```env
VITE_BACKEND_URL=http://localhost:5000/api/
```

> Nếu thiếu key, server vẫn chạy bình thường nhưng chatbot **tự tắt** và nút chatbot **không hiện** ở client.

### Dùng Claude thay cho Gemini (tùy chọn)

```env
CHATBOT_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
# CHATBOT_MODEL=claude-sonnet-5-5   # mạnh hơn, đắt hơn (mặc định claude-haiku-5-5)
```

Cần nạp credit trong <https://console.anthropic.com> (Settings → Billing, nên đặt spend limit). Giá xem tại <https://www.anthropic.com/pricing>.

---

## 5. Biến môi trường (server/.env)

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `CHATBOT_PROVIDER` | `gemini` | `gemini` hoặc `anthropic`. |
| `GEMINI_API_KEY` | _(trống)_ | Key Google AI Studio. Bắt buộc khi dùng Gemini; trống = tắt chatbot. |
| `ANTHROPIC_API_KEY` | _(trống)_ | Key Claude. Chỉ cần khi `CHATBOT_PROVIDER=anthropic`. |
| `CHATBOT_ENABLED` | `true` | Đặt `false` để tắt chatbot dù đã có key. |
| `CHATBOT_MODEL` | tự chọn theo provider | Để trống = `gemini-3.5-flash-lite` / `claude-haiku-5-5`. Ghi đè khi muốn đổi model. |
| `CHATBOT_THINKING_LEVEL` | _(trống)_ | **Chỉ Gemini 3.x**: `minimal`, `low`, `medium`, `high`. Thấp = trả lời nhanh và đỡ tốn hạn mức hơn. Để trống = mặc định của model. Không đặt nếu dùng model Gemini 2.5 (sẽ báo lỗi). |
| `CHATBOT_MAX_TOKENS` | `2048` (Gemini) / `1024` (Claude) | Độ dài tối đa **một** lượt AI trả lời (Gemini tính cả token "suy nghĩ" vào đây). |
| `CHATBOT_MAX_TOOL_ROUNDS` | `4` | Số vòng tra cứu tối đa cho một câu hỏi. |
| `CHATBOT_RATE_LIMIT_PER_MIN` | `8` | Số tin nhắn tối đa mỗi phút / IP. |
| `CHATBOT_DAILY_LIMIT` | `60` | Số tin nhắn tối đa mỗi ngày / IP. |

Các biến đã có từ trước và chatbot cũng dùng: `MONGO_DB`, `ACCESS_TOKEN_SECRET` (nhận diện user đã đăng nhập), `CLIENT_URL` / `ADMIN_URL` (CORS).

---

## 6. Chạy và kiểm tra

```bash
# Terminal 1
cd server && pnpm dev
# Terminal 2
cd client && pnpm dev          # http://localhost:3000
```

### Cách 1 – Thử API bằng Postman / curl (không cần giao diện)

Kiểm tra chatbot đã bật:

```bash
curl http://localhost:5000/api/chatbot/status
# {"success":true,"data":{"enabled":true}}
```

Hỏi một câu (trả lời một lần, dạng JSON):

```bash
curl -X POST http://localhost:5000/api/chatbot/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Gợi ý điện thoại tầm 10 triệu"}]}'
```

Trong Postman: `POST {{baseUrl}}/api/chatbot/chat`, Body → raw → JSON như trên. Muốn thử tra đơn hàng thì thêm header `Authorization: Bearer {{accessToken}}` (token của user, lấy khi đăng nhập). Thử streaming: `curl -N` với đường dẫn `/api/chatbot/stream`.

Mỗi lượt hỏi server in một dòng log theo dõi chi phí:

```
[chatbot] gemini/gemini-3.5-flash-lite user=guest rounds=2 in=3150 out=210
```

(`rounds` = số lần gọi AI, `in`/`out` = số token vào / ra. Dùng để ước lượng mình đang ăn bao nhiêu hạn mức.)

### Cách 2 – Thử trên web

1. Mở `http://localhost:3000` → thấy nút tròn **tối màu** (biểu tượng ✨) phía trên nút chat vàng.
2. Bấm vào, thử các gợi ý có sẵn hoặc gõ: _"Laptop nào hợp để học lập trình, ngân sách 20 triệu?"_
3. Kiểm tra: chữ chạy dần, có dòng "Đang tìm sản phẩm...", có thẻ sản phẩm với giá đúng như trang shop, bấm thẻ sang đúng trang chi tiết.
4. Hỏi _"Có mã giảm giá nào không?"_, _"Phí ship thế nào?"_ → khớp dữ liệu thật.
5. **Chưa đăng nhập** hỏi _"Đơn hàng của tôi đâu?"_ → trợ lý mời đăng nhập. **Đăng nhập** rồi hỏi lại hoặc đưa mã đơn `EL-...` → trợ lý đọc được đơn của chính bạn.
6. Bấm nút ⟲ trên đầu hộp chat để bắt đầu cuộc trò chuyện mới; nút ■ để dừng khi AI đang trả lời.

---

## 7. API

Gốc: `/api/chatbot`

| Method | Đường dẫn | Mô tả |
| --- | --- | --- |
| GET | `/status` | `{ data: { enabled: boolean } }` – client dùng để ẩn/hiện nút chatbot |
| POST | `/chat` | Trả lời một lần (JSON), tiện để thử |
| POST | `/stream` | Trả lời dạng Server-Sent Events (giao diện web dùng cái này) |

Body của `/chat` và `/stream` (auth không bắt buộc – header `Authorization: Bearer <accessToken>` nếu có):

```json
{
  "messages": [
    { "role": "user", "content": "Gợi ý tai nghe chống ồn dưới 3 triệu" },
    { "role": "assistant", "content": "..." },
    { "role": "user", "content": "Cái nào pin trâu hơn?" }
  ]
}
```

Quy tắc: 1–30 tin; `role` là `user` hoặc `assistant`; tin cuối phải của `user` và tối đa **1000 ký tự**.

Kết quả `/chat`: `{ "success": true, "data": { "reply": "...", "products": [ {slug, name, minPrice, ...} ] } }`

Sự kiện của `/stream` (mỗi dòng `data: {json}`, cách nhau một dòng trống):

| `type` | Dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `delta` | `text` | Một đoạn chữ của câu trả lời |
| `status` | `tool` | AI đang tra cứu bằng công cụ nào |
| `products` | `items[]` | Thẻ sản phẩm AI vừa tra được |
| `done` | – | Kết thúc |
| `error` | `message` | Lỗi giữa chừng (thông điệp tiếng Việt, an toàn để hiện cho khách) |

Mã lỗi HTTP: `400` dữ liệu sai · `401` token hết hạn (client tự refresh và gửi lại) · `429` nhắn quá nhanh / hết lượt ngày · `503` chatbot chưa bật hoặc AI quá tải / hết hạn mức / key lỗi · `502` AI không phản hồi.

---

## 8. Các file đã thêm / sửa

**Server** (`server/src`)

| File | Vai trò |
| --- | --- |
| `services/chatbot.prompt.js` | System prompt + **`STORE_INFO`** (thông tin cửa hàng chatbot được nói) |
| `services/chatbot.tools.js` | Các công cụ AI được gọi (chỉ đọc) và schema khai báo cho AI |
| `services/chatbot.service.js` | Vòng lặp AI ⇄ công cụ (dùng chung cho mọi hãng AI), đổi lỗi thành thông báo thân thiện |
| `services/llm/gemini.provider.js` | Nói chuyện với Gemini (`@google/genai`): streaming, function calling, giữ `thoughtSignature` |
| `services/llm/anthropic.provider.js` | Nói chuyện với Claude (`@anthropic-ai/sdk`) |
| `services/llm/index.js` | Chọn provider theo `CHATBOT_PROVIDER` |
| `controllers/chatbot.controller.js` | `/status`, `/chat`, `/stream` (SSE) |
| `routes/modules/chatbot.router.js` | Gắn rate limit + auth tùy chọn + validate |
| `validators/chatbot.validator.js` | Kiểm tra body (Joi) |
| `middlewares/auth.middleware.js` | **Sửa:** thêm `optionalAuthenticate` |
| `middlewares/rateLimit.middleware.js` | **Sửa:** thêm `chatbotLimiter`, `chatbotDailyLimiter` |
| `config/env.config.js`, `.env.example`, `routes/main.router.js`, `package.json` | **Sửa:** biến môi trường, mount `/api/chatbot`, thêm `@google/genai`, `@anthropic-ai/sdk` |

**Client** (`client/src`)

| File | Vai trò |
| --- | --- |
| `components/chatbot/ChatbotWidget.tsx` | Nút nổi + quản lý mở/đóng |
| `components/chatbot/ChatbotWindow.tsx` | Hộp thoại, gợi ý nhanh, tự cuộn |
| `components/chatbot/ChatbotMessageBubble.tsx`, `ChatbotProductCard.tsx`, `ChatbotInput.tsx` | Tin nhắn, thẻ sản phẩm, ô nhập |
| `hooks/useChatbot.ts` | Logic hội thoại: gửi, stream, dừng, lưu `sessionStorage` |
| `api/chatbotApi.ts` | Gọi `/stream` bằng `fetch` + đọc SSE, tự refresh token khi 401 |
| `utils/chatbotFormat.ts` | Hiển thị markdown tối giản **không dùng `dangerouslySetInnerHTML`** |
| `constants/chatbotConstant.ts`, `types/chatbot.ts` | Chữ chào, gợi ý, nhãn công cụ, kiểu dữ liệu |
| `api/endpoints.ts`, `layout/MainLayout.tsx` | **Sửa:** thêm endpoint, gắn `<ChatbotWidget />` |

---

## 9. Tùy biến

**Sửa thông tin cửa hàng / chính sách** – mở `server/src/services/chatbot.prompt.js`, sửa hằng `STORE_INFO`. Phí ship, ngưỡng miễn phí, trạng thái được hủy đơn lấy thẳng từ code nên luôn đúng; **đổi trả, bảo hành, thời gian giao đang là nội dung mẫu** – hãy sửa cho đúng cửa hàng.

> Lưu ý: tab "Chính sách" ở client (`client/src/constants/policyConstant.ts`) đang ghi thanh toán là _COD và PayPal_, trong khi server hỗ trợ _COD, chuyển khoản, VNPay_. Chatbot dùng thông tin của server – nên sửa `policyConstant.ts` cho khớp để khách không thấy hai thông tin khác nhau.

**Đổi giọng điệu / quy tắc trả lời** – sửa phần text trong `buildSystemPrompt` (cùng file). Ví dụ đổi cách xưng hô, giới hạn số sản phẩm gợi ý (đang tối đa 3).

**Đổi model / nhà cung cấp** – đặt `CHATBOT_MODEL` / `CHATBOT_PROVIDER` trong `.env`, khởi động lại server.

**Đổi câu chào / gợi ý nhanh / tên trợ lý** – `client/src/constants/chatbotConstant.ts`.

**Thêm nhà cung cấp AI khác** (vd OpenAI, Groq): copy `services/llm/gemini.provider.js`, cài đúng giao diện (`createSession().step/addToolResults`, `toError`), đăng ký trong `services/llm/index.js` và thêm tên vào `config/env.config.js`.

**Thêm công cụ mới** (vd tra chính sách bảo hành chi tiết, kiểm tra tồn kho theo SKU), trong `chatbot.tools.js`:

1. Viết hàm handler trả về `{ result: {...} }` (có thể kèm `products: [...]` nếu muốn hiện thẻ).
2. Thêm khai báo (`name`, `description`, `input_schema`) vào `TOOL_DEFINITIONS`.
3. Đăng ký handler vào object `HANDLERS`.
4. (Tuỳ chọn) thêm nhãn "Đang ..." vào `CHATBOT_TOOL_LABELS` ở client.

Lưu ý schema tham số của tool nên **đơn giản** (kiểu `string/number/boolean/array/object` có `properties` rõ ràng, không dùng object tự do) để chạy được trên cả Gemini lẫn Claude. Nguyên tắc: tool chỉ **đọc**, dữ liệu nhạy cảm của user luôn lấy từ `ctx.user` (token), **không** nhận id người dùng từ AI.

---

## 10. Hạn mức, chi phí và cách kiểm soát

Với Gemini gói miễn phí bạn **không bị tính tiền**, nhưng bị giới hạn hạn mức (xem mục 3). Với Claude thì tính tiền theo token. Mỗi lượt hỏi thường gọi AI 1–4 lần (tra cứu rồi trả lời); theo dõi bằng dòng log `[chatbot] ... in= out=`.

Các lớp bảo vệ sẵn có (giúp khỏi cạn hạn mức / khỏi tốn tiền):

- **Model nhỏ mặc định** (Flash-Lite / Haiku).
- **Rate limit** mỗi IP: theo phút và theo ngày (`CHATBOT_RATE_LIMIT_PER_MIN`, `CHATBOT_DAILY_LIMIT`).
- **Giới hạn** độ dài tin (1000 ký tự), số tin lịch sử (12), độ dài trả lời (`CHATBOT_MAX_TOKENS`), số vòng tra cứu (`CHATBOT_MAX_TOOL_ROUNDS`), kích thước kết quả công cụ.
- **Ngắt AI ngay** khi khách đóng trang hoặc bấm Dừng.
- Với Gemini 3.x có thể đặt `CHATBOT_THINKING_LEVEL=low` để trả lời nhanh và tốn ít token hơn.

---

## 11. Bảo mật

- Key chỉ ở `server/.env` (đã nằm trong `.gitignore` ở thư mục gốc – hãy kiểm tra lại trước khi push).
- Công cụ **chỉ đọc**; `lookup_my_orders` luôn lọc theo user lấy từ token, đơn của người khác trả về như "không tồn tại". Khách chưa đăng nhập **không được trao** công cụ này.
- Nội dung do người dùng viết (đánh giá, mô tả) có thể chứa câu cố "ra lệnh" cho AI (prompt injection). Prompt đã dặn AI coi đó chỉ là dữ liệu; vì tool chỉ đọc nên rủi ro bị giới hạn ở việc AI nói sai, không thể sửa dữ liệu.
- Client không render HTML từ AI (không `dangerouslySetInnerHTML`), link sản phẩm chỉ do client tự dựng từ `slug`.
- Lỗi của nhà cung cấp AI (key sai, hết hạn mức, model sai...) được ghi vào log server và đổi thành thông báo chung cho khách, không lộ chi tiết.
- Dữ liệu gửi cho AI gồm: câu hỏi của khách, kết quả tra cứu sản phẩm, và (khi khách tự hỏi về đơn) thông tin đơn hàng của chính họ. **Không** gửi tên / email khách. Xem lưu ý về gói miễn phí ở mục 3.
- Server **không lưu** nội dung hội thoại. Hội thoại chỉ nằm trong `sessionStorage` của tab (mất khi đóng tab).

---

## 12. Triển khai (production)

- Đặt `GEMINI_API_KEY` (và các biến khác) trong phần Environment của nơi host (Render, Railway, VPS...), **không** commit.
- Server đã bật `trust proxy` khi `NODE_ENV=production` để rate limit lấy đúng IP sau reverse proxy.
- **Streaming qua Nginx**: server đã gửi `X-Accel-Buffering: no`. Nếu vẫn thấy chữ hiện một cục thay vì chạy dần, kiểm tra proxy/CDN có đang gom đệm (buffering) hoặc nén response không.
- **Nền tảng serverless** (Vercel Functions...) hay giới hạn thời gian response → SSE có thể bị cắt; nên chạy server dạng tiến trình thường (Render/Railway/VPS). Nhớ rằng gói miễn phí tính hạn mức theo project nên mọi người dùng cùng dùng chung một hạn mức.
- Bộ đếm rate limit nằm trong RAM: nếu chạy **nhiều instance** hoặc muốn không reset khi restart thì chuyển sang store dùng Redis (`rate-limit-redis`).
- CORS: thêm domain thật của client vào `CLIENT_URL`.

---

## 13. Khắc phục sự cố

| Triệu chứng | Nguyên nhân / cách xử lý |
| --- | --- |
| Không thấy nút chatbot | Gọi `GET /api/chatbot/status`. `enabled:false` → thiếu `GEMINI_API_KEY` (hoặc `ANTHROPIC_API_KEY` nếu dùng Claude), hoặc `CHATBOT_ENABLED=false`, hoặc quên khởi động lại server sau khi sửa `.env`. Xem dòng `Chatbot AI đang BẬT/TẮT` lúc server khởi động. Kiểm tra thêm `VITE_BACKEND_URL` ở client. |
| "Trợ lý AI đang bảo trì" (503) | Key sai / bị thu hồi. Xem log server dòng `[chatbot] Gemini API lỗi 400/403` hoặc `API key not valid`. |
| "chưa cấu hình đúng model" (503) | `CHATBOT_MODEL` sai hoặc model đã bị ngừng. Xem log `API lỗi 404`; chọn model khác theo <https://aistudio.google.com/rate-limit>. |
| "Trợ lý AI đang quá tải..." (503) | **Hết hạn mức miễn phí** của Gemini (429): chờ vài phút (hạn mức phút) hoặc sang ngày hôm sau (hạn mức ngày). Giảm số người thử cùng lúc, hạ `CHATBOT_MAX_TOOL_ROUNDS`, hoặc đổi sang model có hạn mức cao hơn. |
| "Bạn nhắn hơi nhanh..." (429) | Chạm `CHATBOT_RATE_LIMIT_PER_MIN` / `CHATBOT_DAILY_LIMIT` của chính server bạn. |
| Log có `Gemini API lỗi 400 ... thinking...` | `CHATBOT_THINKING_LEVEL` không hợp với model đang dùng (chỉ dành cho Gemini 3.x). Xóa biến này. |
| Log có `Gemini API lỗi 400 ... thought_signature` | Lỗi trong phần giữ chữ ký suy nghĩ khi gọi công cụ. Code đã giữ nguyên các part của model; nếu vẫn gặp, báo lại kèm tên model đang dùng. |
| Chatbot trả lời "chưa trả lời được câu này" | AI bị bộ lọc an toàn chặn hoặc không sinh ra chữ. Thử diễn đạt khác; kiểm tra log. |
| Chữ hiện một cục, không chạy dần | Proxy/CDN gom đệm response (xem mục 12). Chạy local thì không bị. |
| Lỗi CORS ở console trình duyệt | Origin client chưa nằm trong `CLIENT_URL` / danh sách CORS ở `config/cors.config.js`. |
| Đã đăng nhập mà vẫn bị coi như khách | Token hết hạn/sai. Client tự refresh khi gặp 401; nếu refresh thất bại thì coi như khách – đăng nhập lại. |
| AI nói sai giá / thông tin | Giá luôn lấy từ tool; nếu sai, xem log xem AI có gọi tool không. Model nhẹ (flash-lite) dễ nhầm hơn: thử `CHATBOT_MODEL=gemini-3.6-flash` (nếu còn hạn mức free) hoặc siết quy tắc trong `buildSystemPrompt`. |
| Tìm không ra sản phẩm có sẵn | AI cần slug danh mục/hãng đúng (lấy từ `get_catalog_overview`). Kiểm tra sản phẩm có `isActive`, có giá, danh mục + hãng đang bật (cùng điều kiện với trang shop). |
| `pnpm install` báo thiếu `@google/genai` | Chạy `pnpm install` trong thư mục `server`. |

---

## 14. Hướng phát triển tiếp

- Lưu lịch sử hội thoại vào DB (xem lại, thống kê câu hỏi khách hay hỏi, phát hiện câu bot trả lời kém).
- Cho chatbot kiến thức từ **blog / FAQ** (tìm kiếm văn bản trong bài viết rồi đưa vào ngữ cảnh).
- Tool "thêm vào giỏ" có bước **khách xác nhận** bằng nút bấm (không để AI tự ghi dữ liệu).
- Nút "Chuyển cho nhân viên" mở thẳng hộp chat support khi bot không giải quyết được.
- Hiển thị trên trang chi tiết sản phẩm nút "Hỏi trợ lý về sản phẩm này" (gửi sẵn slug).
- Thêm trang admin xem chi phí / số lượt dùng chatbot.
