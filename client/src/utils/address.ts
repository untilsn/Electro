import type { AddressPlace } from "@/types/user";

/**
 * Giữ lại tỉnh/phường đã lưu (hồ sơ) dù danh sách từ API chưa tải xong (hoặc API không còn mã đó),
 * để ô chọn luôn hiển thị đúng địa chỉ hiện tại thay vì trống.
 */
export const withStoredPlace = (
  places: AddressPlace[],
  stored: AddressPlace | null,
  selectedCode: string,
) =>
  stored && stored.code === selectedCode && !places.some((place) => place.code === stored.code)
    ? [stored, ...places]
    : places;

export const findPlace = (code: string, places: AddressPlace[]) =>
  code ? (places.find((place) => place.code === code) ?? null) : null;
