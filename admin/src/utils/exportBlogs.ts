import { BLOG_STATE_META, getBlogState } from "@/constants/blogConstant";
import type { Blog } from "@/types/blog";
import {
  exportFilename,
  exportTable,
  type ExportCell,
  type ExportFormat,
} from "@/utils/exportData";
import { formatDateTime } from "@/utils/format";

const HEADERS = [
  "STT",
  "Tiêu đề",
  "Slug",
  "Mô tả ngắn",
  "Tags",
  "Tác giả",
  "Nổi bật",
  "Trạng thái",
  "Ngày xuất bản",
  "Ngày tạo",
];

const toRow = (blog: Blog, index: number): ExportCell[] => [
  index + 1,
  blog.title,
  blog.slug,
  blog.excerpt,
  blog.tags.join(", "),
  blog.author?.name ?? "",
  blog.isFeatured,
  BLOG_STATE_META[getBlogState(blog)].label,
  blog.publishedAt ? formatDateTime(blog.publishedAt) : "Chưa xuất bản",
  formatDateTime(blog.createdAt),
];

export const exportBlogs = (blogs: Blog[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("bai-viet", scope),
    format,
    sheetName: "Bài viết",
    headers: HEADERS,
    rows: blogs.map(toRow),
    json: blogs,
  });
