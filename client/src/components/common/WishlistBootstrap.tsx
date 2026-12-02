import { useEffect } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectUser } from "@/redux/slices/userSlice";
import { syncWishlist } from "@/redux/thunks/wishlistThunks";

/**
 * Đồng bộ danh sách yêu thích với tài khoản mỗi khi có người đăng nhập (hoặc mở lại trang khi đang đăng nhập).
 * Khách không cần làm gì: danh sách chỉ nằm trên trình duyệt.
 */
export default function WishlistBootstrap() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectUser)?.id;

  useEffect(() => {
    if (!userId) return;

    void dispatch(syncWishlist()).then((merged) => {
      if (merged > 0) toast.success(`Đã lưu ${merged} sản phẩm yêu thích vào tài khoản`);
    });
  }, [dispatch, userId]);

  return null;
}
