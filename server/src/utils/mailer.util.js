import config from "../config/env.config.js";
import transporter from "../config/nodemailer.config.js";

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    await transporter.sendMail({
      from: `"Electro" <${config.EMAIL_CLIENT}>`,
      to,
      subject,
      html,
      text: text || "Đây là email từ Electro. Vui lòng xem phiên bản HTML.",
    });
  } catch (error) {
    console.error("Gửi email thất bại:", {
      to,
      subject,
      error: error.message,
    });

    throw new Error("Gửi email thất bại");
  }
};

export default sendEmail;
