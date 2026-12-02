export const getVerifyEmailTemplate = ({
  name = "Bạn",
  email,
  verificationLink,
}) => `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>Xác Minh Tài Khoản - Electro</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background-color: #f9fafb;
      color: #111827;
      line-height: 1.6;
    }
    table, td {
      border-collapse: separate;
    }
    a {
      color: #f59e0b;
      text-decoration: none;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }
    .header {
      background-color: #f59e0b;
      padding: 36px 40px;
      text-align: center;
      color: #ffffff;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 1px;
    }
    .content {
      padding: 48px 40px 40px;
    }
    .greeting {
      font-size: 20px;
      font-weight: 600;
      margin: 0 0 16px;
      color: #111827;
    }
    .intro {
      font-size: 16px;
      margin: 0 0 32px;
      color: #374151;
    }
    .highlight {
      color: #f59e0b;
      font-weight: 600;
    }
    .verify-button {
      display: inline-block;
      background-color: #f59e0b;
      color: #ffffff !important;
      padding: 16px 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      text-decoration: none;
      margin: 32px 0;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
      transition: all 0.3s ease;
    }
    .verify-button:hover {
      background-color: #d97706;
      box-shadow: 0 6px 16px rgba(245, 158, 11, 0.4);
    }
    .button-container {
      text-align: center;
    }
    .note {
      font-size: 15px;
      color: #4b5563;
      margin: 0 0 32px;
    }
    .link-box {
      background-color: #f3f4f6;
      border-radius: 8px;
      padding: 16px;
      margin: 24px 0;
      word-break: break-all;
      font-size: 13px;
      color: #6b7280;
    }
    .footer {
      text-align: center;
      padding: 32px 40px;
      color: #6b7280;
      font-size: 14px;
      border-top: 1px solid #e5e7eb;
      background-color: #f9fafb;
    }

    @media only screen and (max-width: 600px) {
      .container { width: 94% !important; margin: 20px auto !important; }
      .header { padding: 30px 24px !important; }
      .content { padding: 40px 24px 32px !important; }
      .verify-button { padding: 14px 32px !important; font-size: 15px !important; }
    }
  </style>
</head>
<body>
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f9fafb;">
    <tr>
      <td align="center">
        <table class="container" cellpadding="0" cellspacing="0" border="0" style="border-radius: 8px; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td class="header">
              <h1>XÁC MINH TÀI KHOẢN</h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td class="content">
              <p class="greeting">Xin chào ${name},</p>

              <p class="intro">
                Bạn chỉ còn một bước nữa để kích hoạt tài khoản với email <br>
                <span class="highlight">${email}</span>
              </p>

              <p style="font-size: 16px; font-weight: 600; margin: 0 0 24px; color: #111827;">
                Nhấn vào nút bên dưới để xác minh tài khoản của bạn:
              </p>

              <div class="button-container">
                <a href="${verificationLink}" class="verify-button">
                  XÁC MINH TÀI KHOẢN
                </a>
              </div>

              <p class="note">
                Link xác minh này có hiệu lực trong <strong>10 phút</strong>.<br>
                Vui lòng không chia sẻ link này với bất kỳ ai.
              </p>

              <p style="font-size: 14px; color: #6b7280; margin: 24px 0 0;">
                Nếu nút bên trên không hoạt động, vui lòng copy và dán link sau vào trình duyệt:
              </p>

              <div class="link-box">
                ${verificationLink}
              </div>

              <p style="font-size: 14px; color: #6b7280; margin: 32px 0 0;">
                Nếu bạn không yêu cầu xác minh tài khoản này, vui lòng bỏ qua email hoặc liên hệ hỗ trợ ngay.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="footer">
              <p style="margin: 0 0 8px;">Trân trọng,</p>
              <p style="margin: 0; font-weight: 600; color: #f59e0b;">Đội ngũ Electro</p>
              <p style="margin: 16px 0 0; font-size: 13px;">
                © ${new Date().getFullYear()} Electro. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
