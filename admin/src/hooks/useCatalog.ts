import { useQuery } from "@tanstack/react-query";

import { catalogApi } from "@/api/catalogApi";

const FIVE_MINUTES = 5 * 60_000;

/** Danh mục (kèm thuộc tính kỹ thuật) dùng làm lựa chọn ở bộ lọc và form sản phẩm */
export const useCategoryOptions = () =>
  useQuery({
    queryKey: ["admin", "catalog", "categories"],
    queryFn: catalogApi.categories,
    staleTime: FIVE_MINUTES,
  });

/** Thương hiệu dùng làm lựa chọn ở bộ lọc và form sản phẩm */
export const useBrandOptions = () =>
  useQuery({
    queryKey: ["admin", "catalog", "brands"],
    queryFn: catalogApi.brands,
    staleTime: FIVE_MINUTES,
  });
