import ConfirmDialog from "@/components/common/ConfirmDialog";

interface UnsavedChangesDialogProps {
  open: boolean;
  /** Chọn "Ở lại chỉnh sửa" hoặc đóng hộp thoại */
  onStay: () => void;
  /** Chọn "Rời trang" */
  onLeave: () => void;
}

/** Hộp thoại cảnh báo khi rời trang lúc form còn thay đổi chưa lưu (dùng bởi useUnsavedChangesGuard) */
export default function UnsavedChangesDialog({ open, onStay, onLeave }: UnsavedChangesDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onStay();
      }}
      tone="warning"
      title="Rời trang mà chưa lưu?"
      description="Các thay đổi bạn vừa nhập sẽ bị mất và không thể khôi phục."
      confirmLabel="Rời trang"
      cancelLabel="Ở lại chỉnh sửa"
      onConfirm={onLeave}
    />
  );
}
