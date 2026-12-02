import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteUser } from "@/hooks/useUsers";
import { PATHS } from "@/routers/paths";
import type { AdminUser } from "@/types/user";
import { getErrorMessage } from "@/utils/error";

interface DeleteUserDialogProps {
  /** `null` = đóng */
  user: Pick<AdminUser, "id" | "name" | "role" | "isBanned" | "reviewCount"> | null;
  /** Là chính tài khoản đang đăng nhập */
  isSelf: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

/**
 * Modal cảnh báo xóa một người dùng.
 * Ba trường hợp server chặn (chính mình, tài khoản quản trị, đã có đánh giá) được giải thích ngay,
 * thay vì cho bấm rồi mới báo lỗi; với tài khoản đã có đánh giá thì dẫn tới trang khóa tài khoản.
 */
export default function DeleteUserDialog({
  user,
  isSelf,
  onClose,
  onDeleted,
}: DeleteUserDialogProps) {
  const navigate = useNavigate();
  const remove = useDeleteUser();

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const hasReviews = user.reviewCount > 0;
  const blocked = isSelf || isAdmin || hasReviews;

  // Chỉ có "Khóa tài khoản" là lối thoát hữu ích cho người đã có đánh giá và chưa bị khóa
  const goToStatus = !isSelf && (isAdmin || (hasReviews && !user.isBanned));

  const handleConfirm = async () => {
    if (blocked) {
      if (goToStatus) navigate(PATHS.userStatus(user.id));
      return;
    }

    try {
      await remove.mutateAsync(user.id);
      toast.success(`Đã xóa người dùng “${user.name}”`);
      onDeleted?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error; // giữ modal mở để thử lại hoặc hủy
    }
  };

  const blockedDescription = isSelf ? (
    <p>Bạn không thể xóa tài khoản đang đăng nhập của chính mình.</p>
  ) : isAdmin ? (
    <div className="space-y-2">
      <p>Không thể xóa tài khoản quản trị.</p>
      <p>Hãy chuyển tài khoản này về vai trò người dùng trước, sau đó mới xóa được.</p>
    </div>
  ) : (
    <div className="space-y-2">
      <p>
        Người dùng đã viết{" "}
        <strong className="text-foreground">{user.reviewCount} đánh giá</strong> sản phẩm nên không
        thể xóa vì sẽ làm mất các đánh giá đó.
      </p>
      <p>
        {user.isBanned
          ? "Tài khoản này đã bị khóa nên không thể đăng nhập."
          : "Bạn có thể khóa tài khoản để người này không còn đăng nhập được nữa."}
      </p>
    </div>
  );

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      tone={blocked ? "warning" : "danger"}
      title={blocked ? "Không thể xóa người dùng này" : `Xóa người dùng “${user.name}”?`}
      description={
        blocked ? (
          blockedDescription
        ) : (
          <div className="space-y-2">
            <p>
              Tài khoản cùng giỏ hàng, danh sách yêu thích và mã giảm giá đã nhận của người này sẽ
              bị xóa vĩnh viễn.
            </p>
            <p className="font-medium text-danger">Hành động này không thể hoàn tác.</p>
          </div>
        )
      }
      confirmLabel={
        blocked
          ? goToStatus
            ? isAdmin
              ? "Đi tới đổi vai trò"
              : "Đi tới khóa tài khoản"
            : "Đã hiểu"
          : "Xóa người dùng"
      }
      cancelLabel={blocked && goToStatus ? "Đóng" : "Hủy"}
      onConfirm={handleConfirm}
    />
  );
}
