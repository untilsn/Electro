import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { categoryApi } from "@/api/categoryApi";
import type { CategoryListParams, CategoryPayload } from "@/types/category";
import { runBulk } from "@/utils/bulk";
import { invalidateAfterDelete } from "@/utils/query";

export const categoryKeys = {
  all: ["admin", "categories"] as const,
  list: (params: CategoryListParams) => [...categoryKeys.all, "list", params] as const,
  detail: (id: string) => [...categoryKeys.all, "detail", id] as const,
};

export const useCategories = (params: CategoryListParams) =>
  useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoryApi.list(params),
    placeholderData: keepPreviousData, // đổi trang/sắp xếp: giữ dữ liệu cũ, không nháy trắng
  });

export const useCategory = (id: string | undefined) =>
  useQuery({
    queryKey: categoryKeys.detail(id ?? ""),
    queryFn: () => categoryApi.get(id!),
    enabled: Boolean(id),
  });

/** Sau mọi thay đổi: làm mới danh sách + chi tiết (kể cả số liệu thống kê) */
const useInvalidateCategories = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: categoryKeys.all });
};

export const useCreateCategory = () => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => categoryApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateCategory = (id: string) => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (payload: Partial<CategoryPayload>) => categoryApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useUploadCategoryImage = () => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => categoryApi.uploadImage(id, file),
    onSuccess: invalidate,
  });
};

export const useSetCategoryStatus = () => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      categoryApi.setStatus(id, isActive),
    onSuccess: invalidate,
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryApi.remove(id),
    onSuccess: (_data, id) => invalidateAfterDelete(queryClient, categoryKeys.all, id),
  });
};

export type BulkAction = "show" | "hide" | "delete";

/** Server chưa có API hàng loạt -> gọi từng danh mục song song, gom kết quả thành công / thất bại */
export const useBulkCategoryAction = () => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: BulkAction }) =>
      runBulk(ids, (id) =>
        action === "delete" ? categoryApi.remove(id) : categoryApi.setStatus(id, action === "show"),
      ),
    onSettled: invalidate,
  });
};
