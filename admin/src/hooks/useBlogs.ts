import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { blogApi } from "@/api/blogApi";
import type { BlogListParams, BlogPayload, BlogStatus } from "@/types/blog";
import { runBulk } from "@/utils/bulk";
import { invalidateAfterDelete } from "@/utils/query";

export const blogKeys = {
  all: ["admin", "blogs"] as const,
  list: (params: BlogListParams) => [...blogKeys.all, "list", params] as const,
  count: (filters: CountFilters, status: BlogStatus | "all") =>
    [...blogKeys.all, "count", status, filters] as const,
  detail: (id: string) => [...blogKeys.all, "detail", id] as const,
};

export const useBlogs = (params: BlogListParams) =>
  useQuery({
    queryKey: blogKeys.list(params),
    queryFn: () => blogApi.list(params),
    placeholderData: keepPreviousData, // đổi trang/sắp xếp: giữ dữ liệu cũ, không nháy trắng
  });

export const useBlog = (id: string | undefined) =>
  useQuery({
    queryKey: blogKeys.detail(id ?? ""),
    queryFn: () => blogApi.get(id!),
    enabled: Boolean(id),
  });

interface CountFilters {
  search?: string;
  isFeatured?: boolean;
}

/**
 * Số bài ở từng tab (Tất cả / Đã xuất bản / Bản nháp) theo tìm kiếm + bộ lọc nổi bật hiện tại.
 * API danh sách chưa có `summary` nên lấy `pagination.total` của 3 truy vấn 1 dòng.
 */
export const useBlogCounts = (filters: CountFilters) =>
  useQueries({
    queries: (["all", "published", "draft"] as const).map((status) => ({
      queryKey: blogKeys.count(filters, status),
      queryFn: async () => {
        const { pagination } = await blogApi.list({
          page: 1,
          limit: 1,
          search: filters.search,
          isFeatured: filters.isFeatured,
          status: status === "all" ? undefined : status,
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        return pagination.total;
      },
      placeholderData: keepPreviousData,
    })),
    combine: (results) => {
      const [all, published, draft] = results.map((result) => result.data);
      return all === undefined || published === undefined || draft === undefined
        ? undefined
        : { all, published, draft };
    },
  });

/** Sau mọi thay đổi: làm mới danh sách + chi tiết + số liệu các tab */
const useInvalidateBlogs = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: blogKeys.all });
};

export const useCreateBlog = () => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: (payload: BlogPayload) => blogApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateBlog = (id: string) => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: (payload: Partial<BlogPayload>) => blogApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetBlogStatus = () => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BlogStatus }) =>
      blogApi.setStatus(id, status),
    onSuccess: invalidate,
  });
};

export const useSetBlogFeatured = () => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      blogApi.setFeatured(id, isFeatured),
    onSuccess: invalidate,
  });
};

export const useDeleteBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => blogApi.remove(id),
    onSuccess: (_data, id) => invalidateAfterDelete(queryClient, blogKeys.all, id),
  });
};

/** Server chưa có API hàng loạt -> gọi từng bài song song, gom kết quả thành công / thất bại */
export const useBulkBlogStatus = () => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: BlogStatus }) =>
      runBulk(ids, (id) => blogApi.setStatus(id, status)),
    onSettled: invalidate,
  });
};

export const useBulkDeleteBlogs = () => {
  const invalidate = useInvalidateBlogs();
  return useMutation({
    mutationFn: (ids: string[]) => runBulk(ids, (id) => blogApi.remove(id)),
    onSettled: invalidate,
  });
};
