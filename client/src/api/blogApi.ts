import { axiosClient } from "@/lib/axios";
import type {
  BlogDetailData,
  BlogListItem,
  BlogListParams,
  BlogListResponse,
  BlogTag,
} from "@/types/blog";

import { BLOG_ENDPOINTS } from "./endpoints";

export const blogApi = {
  getList: ({ search, tag, ...rest }: BlogListParams) =>
    axiosClient
      .get<BlogListResponse>(BLOG_ENDPOINTS.list, {
        // Bỏ chuỗi rỗng để URL gọn, server dùng giá trị mặc định
        params: { ...rest, search: search || undefined, tag: tag || undefined },
      })
      .then((res) => res.data),

  getTags: () =>
    axiosClient.get<{ data: BlogTag[] }>(BLOG_ENDPOINTS.tags).then((res) => res.data.data),

  getFeatured: (limit = 3) =>
    axiosClient
      .get<{ data: BlogListItem[] }>(BLOG_ENDPOINTS.featured, { params: { limit } })
      .then((res) => res.data.data),

  getDetail: (slug: string) =>
    axiosClient
      .get<{ data: BlogDetailData }>(BLOG_ENDPOINTS.detail(slug))
      .then((res) => res.data.data),
};
