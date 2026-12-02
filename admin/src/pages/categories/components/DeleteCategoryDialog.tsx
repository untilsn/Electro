import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteCategory } from "@/hooks/useCategories";
import { PATHS } from "@/routers/paths";
import type { Category } from "@/types/category";
import { getErrorMessage } from "@/utils/error";

interface DeleteCategoryDialogProps {
  /** `null` = đóng */
  category: Pick<Category, "id" | "name" | "productCount"> | null;
  onClose: () => void;
  onDeleted?: () => void;
}

/**
 * Modal cảnh báo xóa một danh mục.
 * Danh mục đang có sản phẩm không xóa được (server chặn) -> thay vì cho bấm rồi báo lỗi,
 * modal giải thích luôn và dẫn tới trang đổi trạng thái (ẩn danh mục).
 */
export default function DeleteCategoryDialog({
  category,
  onClose,
  onDeleted,
}: DeleteCategoryDialogProps) {
  const navigate = useNavigate();
  const remove = useDeleteCategory();

  if (!category) return null;

  const blocked = category.productCount > 0;

  const handleConfirm = async () => {
    if (blocked) {
      navigate(PATHS.categoryStatus(category.id));
      return;
    }

    try {
      await remove.mutateAsync(category.id);
      toast.success(`Đã xóa danh mục “${category.name}”`);
      onDeleted?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error; // giữ modal mở để thử lại hoặc hủy
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      tone={blocked ? "warning" : "danger"}
      title={blocked ? "Không thể xóa danh mục này" : `Xóa danh mục “${category.name}”?`}
      description={
        blocked ? (
          <div className="space-y-2">
            <p>
              Danh mục đang có{" "}
              <strong className="text-foreground">{category.productCount} sản phẩm</strong> nên
              không thể xóa.
            </p>
            <p>Bạn có thể ẩn danh mục để khách hàng không còn thấy nó ở cửa hàng.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p>Danh mục và toàn bộ thuộc tính kỹ thuật của nó sẽ bị xóa vĩnh viễn.</p>
            <p className="font-medium text-danger">Hành động này không thể hoàn tác.</p>
          </div>
        )
      }
      confirmLabel={blocked ? "Đi tới đổi trạng thái" : "Xóa danh mục"}
      cancelLabel={blocked ? "Đóng" : "Hủy"}
      onConfirm={handleConfirm}
    />
  );
}
