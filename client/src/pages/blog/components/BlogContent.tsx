import parse from "html-react-parser";

interface BlogContentProps {
  html: string;
}

/** Hiển thị HTML từ trình soạn thảo (server đã làm sạch trước khi lưu). Kiểu chữ ở `.blog-content` (index.css). */
const BlogContent = ({ html }: BlogContentProps) => (
  <div className="blog-content">{parse(html)}</div>
);

export default BlogContent;
