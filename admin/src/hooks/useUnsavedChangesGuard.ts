import { createElement, useCallback, useEffect, useRef, type ReactElement } from "react";
import { useBlocker } from "react-router-dom";

import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";

/**
 * Chặn rời trang khi form còn thay đổi chưa lưu:
 *  - đổi route trong app  -> hiện hộp thoại xác nhận (`dialog`, nhớ render nó trong JSX)
 *  - đóng tab / tải lại   -> hộp thoại gốc của trình duyệt
 * Gọi `allowLeave()` ngay trước khi điều hướng sau khi LƯU thành công.
 */
export const useUnsavedChangesGuard = (
  dirty: boolean,
): { dialog: ReactElement; allowLeave: () => void } => {
  const allowedRef = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !allowedRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const { state, reset, proceed } = blocker;

  // Chỉ hủy điều hướng khi chọn "Ở lại"; đã bấm "Rời trang" thì để chạy tiếp
  const onStay = useCallback(() => {
    if (state === "blocked" && !allowedRef.current) reset();
  }, [state, reset]);

  const onLeave = useCallback(() => {
    allowedRef.current = true;
    if (state === "blocked") proceed();
  }, [state, proceed]);

  const allowLeave = useCallback(() => {
    allowedRef.current = true;
  }, []);

  // onStay / onLeave chỉ đọc ref khi người dùng bấm nút (không đọc lúc render); rule `refs` không nhận ra
  // điều đó vì file .ts không dùng được JSX mà phải gọi createElement
  // eslint-disable-next-line react-hooks/refs
  const dialog = createElement(UnsavedChangesDialog, {
    open: state === "blocked",
    onStay,
    onLeave,
  });

  return { dialog, allowLeave };
};
