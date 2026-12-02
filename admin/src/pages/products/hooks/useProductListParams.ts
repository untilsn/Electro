import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { DEFAULT_SORT, findSort } from "@/constants/productConstant";
import {
  DEFAULT_PAGE_SIZE,
  parsePageSize,
  parsePositiveInt,
  parseStatusFilter,
  statusToIsActive,
  type StatusFilter,
} from "@/constants/tableConstant";
import type { ProductListParams } from "@/types/product";

export interface ListState {
  page: number;
  limit: number;
  q: string;
  category: string;
  brand: string;
  status: StatusFilter;
  hot: boolean;
  sort: string;
}

type Patch = Partial<ListState>;

/**
 * Toàn bộ trạng thái bảng (trang, số dòng, tìm kiếm, bộ lọc, sắp xếp) nằm trên URL:
 * tải lại trang, nút Back và chia sẻ link đều giữ nguyên kết quả đang xem.
 */
export const useProductListParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo<ListState>(
    () => ({
      page: parsePositiveInt(searchParams.get("page"), 1),
      limit: parsePageSize(searchParams.get("limit")),
      q: searchParams.get("q") ?? "",
      category: searchParams.get("category") ?? "",
      brand: searchParams.get("brand") ?? "",
      status: parseStatusFilter(searchParams.get("status")),
      hot: searchParams.get("hot") === "1",
      sort: findSort(searchParams.get("sort") ?? DEFAULT_SORT).value,
    }),
    [searchParams],
  );

  /** Đổi bộ lọc / sắp xếp / số dòng thì về trang 1; chỉ đổi `page` thì giữ nguyên */
  const update = useCallback(
    (patch: Patch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const set = (key: string, value: string | number | boolean, fallback: unknown) => {
            if (value === fallback || value === "") next.delete(key);
            else next.set(key, String(value === true ? 1 : value));
          };

          if (patch.q !== undefined) set("q", patch.q.trim(), "");
          if (patch.category !== undefined) set("category", patch.category, "");
          if (patch.brand !== undefined) set("brand", patch.brand, "");
          if (patch.status !== undefined) set("status", patch.status, "all");
          if (patch.hot !== undefined) set("hot", patch.hot, false);
          if (patch.sort !== undefined) set("sort", patch.sort, DEFAULT_SORT);
          if (patch.limit !== undefined) set("limit", patch.limit, DEFAULT_PAGE_SIZE);

          if (patch.page !== undefined) set("page", patch.page, 1);
          else next.delete("page");

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const reset = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        const limit = prev.get("limit");
        if (limit) next.set("limit", limit); // giữ số dòng mỗi trang
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const apiParams = useMemo<ProductListParams>(() => {
    const sort = findSort(state.sort);
    return {
      page: state.page,
      limit: state.limit,
      search: state.q || undefined,
      category: state.category || undefined,
      brand: state.brand || undefined,
      isActive: statusToIsActive(state.status),
      isHot: state.hot ? true : undefined,
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder,
    };
  }, [state]);

  const hasFilters = Boolean(state.q || state.category || state.brand || state.hot || state.status !== "all");

  return { state, apiParams, update, reset, hasFilters };
};
