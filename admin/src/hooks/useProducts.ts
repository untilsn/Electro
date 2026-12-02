import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { productApi } from "@/api/productApi";
import type { StatusFilter } from "@/constants/tableConstant";
import type {
  CreateProductInput,
  ProductInput,
  ProductListParams,
  ProductStatusInput,
  VariantInput,
} from "@/types/product";
import { runBulk } from "@/utils/bulk";
import { invalidateAfterDelete } from "@/utils/query";

type CountFilters = Pick<ProductListParams, "search" | "category" | "brand" | "isHot">;

export const productKeys = {
  all: ["admin", "products"] as const,
  list: (params: ProductListParams) => [...productKeys.all, "list", params] as const,
  counts: (filters: CountFilters) => [...productKeys.all, "counts", filters] as const,
  detail: (id: string) => [...productKeys.all, "detail", id] as const,
};

// -------------------------------------------------------------------------- Truy vấn

export const useProductList = (params: ProductListParams) =>
  useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productApi.list(params),
    placeholderData: keepPreviousData,
  });

/** Số sản phẩm theo từng tab trạng thái (theo các bộ lọc còn lại) */
export const useProductCounts = (filters: CountFilters) =>
  useQuery({
    queryKey: productKeys.counts(filters),
    queryFn: async (): Promise<Record<StatusFilter, number>> => {
      const base: ProductListParams = {
        ...filters,
        page: 1,
        limit: 1,
        sortBy: "createdAt",
        sortOrder: "desc",
      };
      const [all, active, inactive] = await Promise.all([
        productApi.list(base),
        productApi.list({ ...base, isActive: true }),
        productApi.list({ ...base, isActive: false }),
      ]);
      return {
        all: all.pagination.total,
        active: active.pagination.total,
        inactive: inactive.pagination.total,
      };
    },
    placeholderData: keepPreviousData,
  });

export const useProduct = (id: string | undefined) =>
  useQuery({
    queryKey: productKeys.detail(id ?? ""),
    queryFn: () => productApi.get(id as string),
    enabled: Boolean(id),
  });

// -------------------------------------------------------------------------- Thay đổi dữ liệu

/** Mọi thay đổi đều làm mới danh sách + chi tiết + số đếm */
const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: productKeys.all });
};

export const useCreateProduct = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: CreateProductInput) => productApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateProduct = (id: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: Partial<ProductInput>) => productApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetProductStatus = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, ...payload }: ProductStatusInput & { id: string }) =>
      productApi.setStatus(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.remove(id),
    onSuccess: (_data, id) => invalidateAfterDelete(queryClient, productKeys.all, id),
  });
};

export const useBulkStatus = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ ids, isActive }: { ids: string[]; isActive: boolean }) =>
      runBulk(ids, (id) => productApi.setStatus(id, { isActive })),
    onSettled: invalidate,
  });
};

export const useBulkDelete = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (ids: string[]) => runBulk(ids, (id) => productApi.remove(id)),
    onSettled: invalidate,
  });
};

// -------------------------------------------------------------------------- Phân loại

export const useCreateVariant = (productId: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: VariantInput) => productApi.createVariant(productId, payload),
    onSuccess: invalidate,
  });
};

export const useUpdateVariant = (productId: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ variantId, ...payload }: Partial<VariantInput> & { variantId: string }) =>
      productApi.updateVariant(productId, variantId, payload),
    onSuccess: invalidate,
  });
};

export const useRemoveVariant = (productId: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (variantId: string) => productApi.removeVariant(productId, variantId),
    onSuccess: invalidate,
  });
};

export const useBulkDiscount = (productId: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ percent, variantIds }: { percent: number; variantIds?: string[] }) =>
      productApi.bulkDiscount(productId, percent, variantIds),
    onSuccess: invalidate,
  });
};
