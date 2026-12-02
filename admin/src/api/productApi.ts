import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  CreateProductInput,
  PagedResult,
  Product,
  ProductDetail,
  ProductInput,
  ProductListParams,
  ProductStatusInput,
  Variant,
  VariantInput,
} from "@/types/product";

const BASE = ADMIN_ENDPOINTS.products;

interface Envelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface ListEnvelope<T> extends Envelope<T[]> {
  pagination: PagedResult<T>["pagination"];
}

const unwrap = <T>(promise: Promise<{ data: Envelope<T> }>) => promise.then((res) => res.data.data);

export const productApi = {
  list: (params: ProductListParams): Promise<PagedResult<Product>> =>
    axiosAdmin
      .get<ListEnvelope<Product>>(BASE, { params })
      .then((res) => ({ items: res.data.data, pagination: res.data.pagination })),

  get: (id: string) => unwrap(axiosAdmin.get<Envelope<ProductDetail>>(`${BASE}/${id}`)),

  create: (payload: CreateProductInput) =>
    unwrap(axiosAdmin.post<Envelope<ProductDetail>>(BASE, payload)),

  update: (id: string, payload: Partial<ProductInput>) =>
    unwrap(axiosAdmin.put<Envelope<Product>>(`${BASE}/${id}`, payload)),

  setStatus: (id: string, payload: ProductStatusInput) =>
    unwrap(axiosAdmin.patch<Envelope<Product>>(`${BASE}/${id}/status`, payload)),

  remove: (id: string) => axiosAdmin.delete(`${BASE}/${id}`).then(() => undefined),

  // ---------------------------------------------------------------- Phân loại (variant)
  createVariant: (productId: string, payload: VariantInput) =>
    unwrap(axiosAdmin.post<Envelope<Variant>>(`${BASE}/${productId}/variants`, payload)),

  updateVariant: (productId: string, variantId: string, payload: Partial<VariantInput>) =>
    unwrap(
      axiosAdmin.put<Envelope<Variant>>(`${BASE}/${productId}/variants/${variantId}`, payload),
    ),

  removeVariant: (productId: string, variantId: string) =>
    axiosAdmin.delete(`${BASE}/${productId}/variants/${variantId}`).then(() => undefined),

  /** variantIds bỏ trống = áp dụng cho tất cả phân loại của sản phẩm */
  bulkDiscount: (productId: string, discountPercent: number, variantIds?: string[]) =>
    unwrap(
      axiosAdmin.patch<Envelope<Variant[]>>(`${BASE}/${productId}/variants/discount`, {
        discountPercent,
        variantIds,
      }),
    ),
};
