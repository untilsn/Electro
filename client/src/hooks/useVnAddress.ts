import { useQuery } from "@tanstack/react-query";

import { addressApi } from "@/api/addressApi";
import type { AddressPlace } from "@/types/user";

const collator = new Intl.Collator("vi");

/** Sắp xếp theo bảng chữ cái tiếng Việt cho dễ tìm trong danh sách */
const sortByName = (places: AddressPlace[]) =>
  [...places].sort((a, b) => collator.compare(a.name, b.name));

/** Danh sách Tỉnh/Thành phố. Dữ liệu hành chính ít đổi nên cache vĩnh viễn trong phiên. */
export const useProvinces = () =>
  useQuery({
    queryKey: ["address", "provinces"],
    queryFn: addressApi.getProvinces,
    staleTime: Infinity,
    select: sortByName,
  });

/** Danh sách Phường/Xã của một tỉnh; chỉ gọi khi đã chọn tỉnh */
export const useWards = (provinceCode: string) =>
  useQuery({
    queryKey: ["address", "wards", provinceCode],
    queryFn: () => addressApi.getWards(provinceCode),
    enabled: Boolean(provinceCode),
    staleTime: Infinity,
    select: sortByName,
  });
