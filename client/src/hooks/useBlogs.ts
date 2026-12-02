import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { blogApi } from "@/api/blogApi";
import type { BlogListParams } from "@/types/blog";

const blogKeys = {
  all: ["blogs"] as const,
  list: (params: BlogListParams) => [...blogKeys.all, "list", params] as const,
  tags: () => [...blogKeys.all, "tags"] as const,
  featured: (limit: number) => [...blogKeys.all, "featured", limit] as const,
  detail: (slug: string) => [...blogKeys.all, "detail", slug] as const,
};

/** Danh sách bài viết; giữ dữ liệu trang cũ trong lúc tải trang mới để khỏi nháy trắng */
export const useBlogs = (params: BlogListParams) =>
  useQuery({
    queryKey: blogKeys.list(params),
    queryFn: () => blogApi.getList(params),
    placeholderData: keepPreviousData,
  });

export const useBlogTags = () => useQuery({ queryKey: blogKeys.tags(), queryFn: blogApi.getTags });

export const useFeaturedBlogs = (limit = 3) =>
  useQuery({ queryKey: blogKeys.featured(limit), queryFn: () => blogApi.getFeatured(limit) });

export const useBlogDetail = (slug: string) =>
  useQuery({
    queryKey: blogKeys.detail(slug),
    queryFn: () => blogApi.getDetail(slug),
    // 404 là kết quả chắc chắn, không cần thử lại
    retry: (failureCount, error) =>
      !(isAxiosError(error) && error.response?.status === 404) && failureCount < 1,
  });
