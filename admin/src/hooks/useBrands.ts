import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { brandApi } from "@/api/brandApi";
import type { BrandListParams, BrandPayload } from "@/types/brand";
import { runBulk } from "@/utils/bulk";
import { invalidateAfterDelete } from "@/utils/query";

export const brandKeys = {
  all: ["admin", "brands"] as const,
  list: (params: BrandListParams) => [...brandKeys.all, "list", params] as const,
  detail: (id: string) => [...brandKeys.all, "detail", id] as const,
};

/** Danh sách thương hiệu trong ô chọn của form sản phẩm (useCatalog) – cần làm mới khi thương hiệu đổi */
const CATALOG_BRANDS_KEY = ["admin", "catalog", "brands"] as const;

export const useBrands = (params: BrandListParams) =>
  useQuery({
    queryKey: brandKeys.list(params),
    queryFn: () => brandApi.list(params),
    placeholderData: keepPreviousData, // đổi trang/sắp xếp: giữ dữ liệu cũ, không nháy trắng
  });

export const useBrand = (id: string | undefined) =>
  useQuery({
    queryKey: brandKeys.detail(id ?? ""),
    queryFn: () => brandApi.get(id!),
    enabled: Boolean(id),
  });

/** Sau mọi thay đổi: làm mới danh sách (kể cả số liệu thống kê) + ô chọn thương hiệu ở form sản phẩm */
const useInvalidateBrands = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: brandKeys.all }),
      queryClient.invalidateQueries({ queryKey: CATALOG_BRANDS_KEY }),
    ]);
};

export const useCreateBrand = () => {
  const invalidate = useInvalidateBrands();
  return useMutation({
    mutationFn: (payload: BrandPayload) => brandApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateBrand = () => {
  const invalidate = useInvalidateBrands();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<BrandPayload> }) =>
      brandApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useUploadBrandLogo = () => {
  const invalidate = useInvalidateBrands();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => brandApi.uploadLogo(id, file),
    onSuccess: invalidate,
  });
};

export const useSetBrandStatus = () => {
  const invalidate = useInvalidateBrands();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      brandApi.setStatus(id, isActive),
    onSuccess: invalidate,
  });
};

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandApi.remove(id),
    onSuccess: (_data, id) =>
      Promise.all([
        invalidateAfterDelete(queryClient, brandKeys.all, id),
        queryClient.invalidateQueries({ queryKey: CATALOG_BRANDS_KEY }),
      ]),
  });
};

export type BulkAction = "show" | "hide" | "delete";

/** Server chưa có API hàng loạt -> gọi từng thương hiệu song song, gom kết quả thành công / thất bại */
export const useBulkBrandAction = () => {
  const invalidate = useInvalidateBrands();
  return useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: BulkAction }) =>
      runBulk(ids, (id) =>
        action === "delete" ? brandApi.remove(id) : brandApi.setStatus(id, action === "show"),
      ),
    onSettled: invalidate,
  });
};
