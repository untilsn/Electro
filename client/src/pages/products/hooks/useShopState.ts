import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import {
  countActiveFilters,
  parseShopParams,
  serializeShopParams,
  toggleInList,
  withCategory,
  withoutFilters,
  type ShopState,
  type SortValue,
} from "@/utils/shopParams";

/**
 * Trạng thái bộ lọc của trang Shop, lưu hoàn toàn trên URL.
 * Mọi thay đổi bộ lọc/sắp xếp đều quay về trang 1; chỉ `setPage` giữ nguyên bộ lọc.
 */
export const useShopState = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useMemo(() => parseShopParams(searchParams), [searchParams]);

  const update = useCallback(
    (updater: (current: ShopState) => ShopState, options?: { replace?: boolean }) => {
      setSearchParams((prev) => serializeShopParams(updater(parseShopParams(prev))), options);
    },
    [setSearchParams],
  );

  /** Đổi bộ lọc => về trang 1 */
  const change = useCallback(
    (updater: (current: ShopState) => ShopState) => update((s) => ({ ...updater(s), page: 1 })),
    [update],
  );

  const actions = useMemo(
    () => ({
      setCategory: (slug: string | null) => update((s) => withCategory(s, slug)),
      toggleBrand: (slug: string) =>
        change((s) => ({ ...s, brands: toggleInList(s.brands, slug) })),
      setPrice: (min: number | null, max: number | null) =>
        change((s) => ({ ...s, minPrice: min, maxPrice: max })),
      toggleSpec: (key: string, value: string) =>
        change((s) => {
          const values = toggleInList(s.specs[key] ?? [], value);
          const specs = { ...s.specs, [key]: values };
          if (!values.length) delete specs[key];
          return { ...s, specs };
        }),
      setSpecRange: (key: string, min?: string, max?: string) =>
        change((s) => {
          const specRanges = { ...s.specRanges };
          if (min || max) specRanges[key] = { min, max };
          else delete specRanges[key];
          return { ...s, specRanges };
        }),
      setSearch: (search: string) => change((s) => ({ ...s, search: search.trim() })),
      setSort: (sort: SortValue) => change((s) => ({ ...s, sort })),
      setPage: (page: number) => update((s) => ({ ...s, page })),
      /** Dùng khi trang hiện tại vượt quá tổng số trang: thay thế URL, không thêm vào lịch sử */
      replacePage: (page: number) => update((s) => ({ ...s, page }), { replace: true }),
      clearAll: () => update((s) => withoutFilters(s)),
    }),
    [update, change],
  );

  return { state, activeCount: countActiveFilters(state), actions };
};

export type ShopActions = ReturnType<typeof useShopState>["actions"];
