import type { StatusFilter } from "@/constants/tableConstant";
import type { Blog, BlogSortBy } from "@/types/blog";

type BadgeTone = "primary" | "secondary" | "success" | "warning" | "danger" | "muted";

export const MAX_BLOG_TAGS = 10;
export const MAX_BLOG_TAG_LENGTH = 30;

/** Trạng thái hiển thị của bài: "scheduled" = đã xuất bản nhưng chưa tới giờ hẹn */
export type BlogState = "draft" | "scheduled" | "published";

export const BLOG_STATE_META: Record<BlogState, { label: string; tone: BadgeTone }> = {
  draft: { label: "Bản nháp", tone: "muted" },
  scheduled: { label: "Hẹn giờ", tone: "warning" },
  published: { label: "Đã xuất bản", tone: "success" },
};

export const getBlogState = (
  blog: Pick<Blog, "status" | "publishedAt">,
  now = new Date(),
): BlogState => {
  if (blog.status === "draft") return "draft";
  if (blog.publishedAt && new Date(blog.publishedAt) > now) return "scheduled";
  return "published";
};

/** Tab lọc dùng chung kiểu `StatusFilter`: active = đã xuất bản, inactive = bản nháp */
export const BLOG_STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "active", label: "Đã xuất bản" },
  { value: "inactive", label: "Bản nháp" },
];

export const BLOG_STATUS_OPTIONS = [
  { value: "draft", label: "Bản nháp" },
  { value: "published", label: "Xuất bản" },
];

export const BLOG_FEATURED_FILTER_OPTIONS = [
  { value: "all", label: "Tất cả bài viết" },
  { value: "featured", label: "Chỉ bài nổi bật" },
];

export const BLOG_SORT_KEYS = new Set<string>(["createdAt", "publishedAt", "title"]);

export const BLOG_SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Mới tạo nhất" },
  { value: "createdAt:asc", label: "Tạo lâu nhất" },
  { value: "publishedAt:desc", label: "Xuất bản mới nhất" },
  { value: "publishedAt:asc", label: "Xuất bản cũ nhất" },
  { value: "title:asc", label: "Tiêu đề A → Z" },
  { value: "title:desc", label: "Tiêu đề Z → A" },
];

/** Bấm tiêu đề cột lần đầu: hướng mặc định hợp lý (ngày: mới trước, chữ: A → Z) */
export const BLOG_FIRST_SORT_ORDER: Record<BlogSortBy, "asc" | "desc"> = {
  createdAt: "desc",
  publishedAt: "desc",
  title: "asc",
};
