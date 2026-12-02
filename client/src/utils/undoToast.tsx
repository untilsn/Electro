import toast from "react-hot-toast";

/** Toast kèm nút "Hoàn tác" để xóa nhầm vẫn lấy lại được (không cần hộp thoại xác nhận) */
export const showUndoToast = (message: string, onUndo: () => void) =>
  toast(
    (t) => (
      <span className="flex items-center gap-3">
        <span>{message}</span>
        <button
          type="button"
          onClick={() => {
            onUndo();
            toast.dismiss(t.id);
          }}
          className="font-semibold text-primary-dark underline underline-offset-2"
        >
          Hoàn tác
        </button>
      </span>
    ),
    { duration: 6000 },
  );
