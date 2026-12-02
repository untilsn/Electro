import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type { Blog, BlogListParams, BlogListResult, BlogPayload, BlogStatus } from "@/types/blog";

const BASE = ADMIN_ENDPOINTS.blogs;

interface ListApiResponse {
  data: Blog[];
  pagination: BlogListResult["pagination"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

/** create / update nhận multipart/form-data: field chữ + file ảnh ở field `thumbnail` */
const toFormData = (payload: Partial<BlogPayload>) => {
  const body = new FormData();

  if (payload.title !== undefined) body.append("title", payload.title);
  // Slug rỗng KHÔNG được gửi (server báo lỗi chuỗi rỗng); bỏ trống = để server tự xử lý
  if (payload.slug) body.append("slug", payload.slug);
  if (payload.excerpt !== undefined) body.append("excerpt", payload.excerpt);
  if (payload.content !== undefined) body.append("content", payload.content);
  if (payload.tags !== undefined) body.append("tags", JSON.stringify(payload.tags));
  if (payload.status !== undefined) body.append("status", payload.status);
  if (payload.isFeatured !== undefined) body.append("isFeatured", String(payload.isFeatured));
  if (payload.publishedAt) body.append("publishedAt", payload.publishedAt);
  if (payload.thumbnail) body.append("thumbnail", payload.thumbnail);

  return body;
};

const multipart = { headers: { "Content-Type": "multipart/form-data" }, timeout: 60_000 };

export const blogApi = {
  list: async (params: BlogListParams): Promise<BlogListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<BlogListParams, "page" | "limit">): Promise<Blog[]> => {
    const first = await blogApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await blogApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<Blog>(axiosAdmin.get(`${BASE}/${id}`)),

  create: (payload: BlogPayload) =>
    unwrap<Blog>(axiosAdmin.post(BASE, toFormData(payload), multipart)),

  update: (id: string, payload: Partial<BlogPayload>) =>
    unwrap<Blog>(axiosAdmin.put(`${BASE}/${id}`, toFormData(payload), multipart)),

  setStatus: (id: string, status: BlogStatus) =>
    unwrap<Blog>(axiosAdmin.patch(`${BASE}/${id}/status`, { status })),

  setFeatured: (id: string, isFeatured: boolean) =>
    unwrap<Blog>(axiosAdmin.patch(`${BASE}/${id}/featured`, { isFeatured })),

  remove: (id: string) => axiosAdmin.delete(`${BASE}/${id}`),
};
