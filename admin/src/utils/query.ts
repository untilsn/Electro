import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Làm mới dữ liệu sau khi XÓA một bản ghi, nhưng bỏ qua query chi tiết của chính bản ghi đó.
 *
 * Nếu làm mới luôn cả chi tiết thì trang chi tiết đang mở sẽ gọi lại API với id vừa xóa,
 * nhận 404 và hiện màn hình lỗi / toast lỗi ngay trước khi kịp chuyển về danh sách.
 * Query chi tiết có dạng `[...keys.all, "detail", id]`.
 */
export const invalidateAfterDelete = (queryClient: QueryClient, baseKey: QueryKey, id: string) => {
  const detailIndex = baseKey.length;

  return queryClient.invalidateQueries({
    queryKey: baseKey,
    predicate: (query) =>
      !(query.queryKey[detailIndex] === "detail" && query.queryKey[detailIndex + 1] === id),
  });
};
