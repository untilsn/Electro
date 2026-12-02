import { useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";

/**
 * Cảnh báo khi rời trang lúc form còn thay đổi chưa lưu:
 *  - đổi route trong app -> hiện `dialog` (nhớ render nó trong JSX)
 *  - đóng tab / tải lại  -> hộp thoại gốc của trình duyệt
 * Gọi `allowLeave()` ngay trước khi điều hướng sau khi lưu thành công.
 */
export const useUnsavedChangesGuard = (dirty: boolean) => {
  const allowed = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !allowed.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const dialog = (
    <ConfirmDialog
      open={blocker.state === "blocked"}
      onOpenChange={(open) => {
        // Chỉ hủy điều hướng khi người dùng chọn "Ở lại"; đã bấm "Rời trang" thì để chạy tiếp
        if (!open && blocker.state === "blocked" && !allowed.current) blocker.reset();
      }}
      tone="warning"
      title="Rời trang mà chưa lưu?"
      description="Các thay đổi bạn vừa nhập sẽ bị mất và không thể khôi phục."
      confirmLabel="Rời trang"
      cancelLabel="Ở lại chỉnh sửa"
      onConfirm={() => {
        allowed.current = true;
        if (blocker.state === "blocked") blocker.proceed();
      }}
    />
  );

  return {
    dialog,
    allowLeave: () => {
      allowed.current = true;
    },
  };
};
