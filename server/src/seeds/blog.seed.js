import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Blog from "../models/blog.model.js";
import User from "../models/user.model.js";
import { generateSlug } from "../utils/slug.util.js";

/**
 * Seed vài bài viết mẫu (đã xuất bản) để xem giao diện blog ở client.
 * Chạy: pnpm seed:blog
 *
 * - Cần ít nhất 1 tài khoản admin (làm tác giả).
 * - Bài đã tồn tại (theo slug) được giữ nguyên.
 * - Chưa có ảnh: client tự hiện khung dự phòng. Ảnh thật thêm khi tạo/sửa bài qua API admin.
 */
const POSTS = [
  {
    title: "Top 5 laptop mỏng nhẹ đáng mua cho sinh viên năm nay",
    excerpt: "Pin trâu, màn đẹp, giá dễ chịu: danh sách laptop mỏng nhẹ phù hợp học tập và làm việc hằng ngày.",
    tags: ["laptop", "đánh giá"],
    isFeatured: true,
  },
  {
    title: "Cách chọn tai nghe không dây phù hợp với nhu cầu của bạn",
    excerpt: "Chống ồn, độ trễ, thời lượng pin... những tiêu chí quan trọng khi chọn tai nghe không dây.",
    tags: ["tai nghe", "hướng dẫn"],
    isFeatured: true,
  },
  {
    title: "Bàn phím cơ cho người mới: switch nào hợp với bạn?",
    excerpt: "Linear, tactile hay clicky? Hiểu đúng về switch để chọn được bàn phím cơ gõ sướng tay.",
    tags: ["bàn phím", "hướng dẫn"],
    isFeatured: true,
  },
  {
    title: "5 mẹo kéo dài tuổi thọ pin điện thoại",
    excerpt: "Những thói quen sạc đơn giản giúp pin điện thoại bền hơn sau nhiều năm sử dụng.",
    tags: ["điện thoại", "mẹo hay"],
  },
  {
    title: "Chuột gaming và chuột văn phòng khác nhau thế nào?",
    excerpt: "DPI, polling rate, trọng lượng và thiết kế: khi nào bạn thật sự cần một chiếc chuột gaming.",
    tags: ["chuột", "đánh giá"],
  },
  {
    title: "Tin công nghệ tuần này: những sản phẩm đáng chú ý",
    excerpt: "Tổng hợp nhanh các sản phẩm và xu hướng công nghệ nổi bật trong tuần.",
    tags: ["tin tức"],
  },
  {
    title: "Vệ sinh laptop tại nhà đúng cách để máy luôn mát",
    excerpt: "Các bước vệ sinh quạt, khe tản nhiệt và bàn phím an toàn mà không cần mang ra tiệm.",
    tags: ["laptop", "mẹo hay"],
  },
];

const buildContent = (post) => `
<p>${post.excerpt}</p>
<h2>Tổng quan</h2>
<p>Đây là bài viết mẫu dùng để kiểm tra giao diện blog. Nội dung thật sẽ được soạn bằng trình soạn thảo ở trang quản trị.</p>
<blockquote><p>Chọn sản phẩm phù hợp nhu cầu quan trọng hơn chọn sản phẩm đắt nhất.</p></blockquote>
<h2>Những điểm cần lưu ý</h2>
<ul>
  <li>Xác định ngân sách và nhu cầu sử dụng chính.</li>
  <li>So sánh ít nhất hai đến ba lựa chọn trước khi quyết định.</li>
  <li>Ưu tiên sản phẩm có chính sách bảo hành rõ ràng.</li>
</ul>
<p>Cảm ơn bạn đã đọc bài viết!</p>`;

const run = async () => {
  await connectDB();
  await Blog.init(); // đảm bảo các index (unique) đã được tạo

  const admin = await User.findOne({ role: "admin" }).select("_id");
  if (!admin) throw new Error("Chưa có tài khoản admin để làm tác giả bài viết.");

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;

  for (const [index, post] of POSTS.entries()) {
    const slug = generateSlug(post.title);
    if (await Blog.exists({ slug })) {
      console.log(`- Bỏ qua (đã tồn tại): ${post.title}`);
      continue;
    }

    await Blog.create({
      ...post,
      slug,
      content: buildContent(post),
      author: admin._id,
      status: "published",
      publishedAt: new Date(now - index * DAY), // bài đầu tiên mới nhất
    });
    console.log(`+ Đã tạo: ${post.title}`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed blog thất bại:", error);
  process.exit(1);
});
