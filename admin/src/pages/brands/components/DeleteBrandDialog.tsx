import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteBrand } from "@/hooks/useBrands";
import { PATHS } from "@/routers/paths";
import type { Brand } from "@/types/brand";
import { getErrorMessage } from "@/utils/error";

interface DeleteBrandDialogProps {
  /** `null` = đóng */
  brand: Pick<Brand, "id" | "name" | "productCount" | "isActive"> | null;
  onClose: () => void;
  onDeleted?: () => void;
}

/**
 * Modal cảnh báo xóa một thương hiệu.
 * Thương hiệu đang có sản phẩm không xóa được (server chặn) -> thay vì cho bấm rồi báo lỗi,
 * modal giải thích luôn và dẫn tới trang đổi trạng thái (ẩn thương hiệu).
 */
export default function DeleteBrandDialog({ brand, onClose, onDeleted }: DeleteBrandDialogProps) {
  const navigate = useNavigate();
  const remove = useDeleteBrand();

  if (!brand) return null;

  const blocked = brand.productCount > 0;
  // Đã ẩn rồi thì không còn gì để làm ở trang trạng thái -> chỉ cần đóng modal
  const goToStatus = blocked && brand.isActive;

  const handleConfirm = async () => {
    if (blocked) {
      if (goToStatus) navigate(PATHS.brandStatus(brand.id));
      return;
    }

    try {
      await remove.mutateAsync(brand.id);
      toast.success(`Đã xóa thương hiệu “${brand.name}”`);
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
      title={blocked ? "Không thể xóa thương hiệu này" : `Xóa thương hiệu “${brand.name}”?`}
      description={
        blocked ? (
          <div className="space-y-2">
            <p>
              Thương hiệu đang có{" "}
              <strong className="text-foreground">{brand.productCount} sản phẩm</strong> nên không
              thể xóa.
            </p>
            <p>
              {brand.isActive
                ? "Bạn có thể ẩn thương hiệu để khách hàng không còn thấy nó ở cửa hàng."
                : "Thương hiệu này đang được ẩn khỏi cửa hàng."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p>Thương hiệu sẽ bị xóa vĩnh viễn.</p>
            <p className="font-medium text-danger">Hành động này không thể hoàn tác.</p>
          </div>
        )
      }
      confirmLabel={blocked ? (goToStatus ? "Đi tới đổi trạng thái" : "Đã hiểu") : "Xóa thương hiệu"}
      cancelLabel={goToStatus ? "Đóng" : "Hủy"}
      onConfirm={handleConfirm}
    />
  );
}
