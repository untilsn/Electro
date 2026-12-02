import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";

import { cartApi } from "@/api/cartApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setCartQuantity } from "@/redux/slices/cartSlice";
import { selectIsAuthenticated } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";
import type { AddCartItemInput, Cart, CartTarget } from "@/types/cart";
import { getErrorData, getErrorMessage } from "@/utils/error";

export const CART_QUERY_KEY = ["cart"] as const;

/**
 * Giỏ hàng của người đang đăng nhập (khách chưa có giỏ nên không gọi API).
 * `fresh`: luôn tải lại khi mở trang giỏ để giá / tồn kho hiển thị đúng lúc thanh toán.
 */
export const useCartQuery = ({ fresh = false } = {}) => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: cartApi.getCart,
    enabled: isAuthenticated,
    ...(fresh && { staleTime: 0 }),
  });
};

/**
 * Gắn MỘT lần ở MainLayout: đồng bộ giỏ hàng từ server lên Redux (số hiển thị ở badge header)
 * và báo các thay đổi server tự thực hiện trên giỏ (sản phẩm ngừng bán, hạ số lượng theo kho...).
 */
export const useCartSync = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { data } = useCartQuery();

  const totalQuantity = data?.totalQuantity;

  useEffect(() => {
    if (!isAuthenticated) dispatch(setCartQuantity(0));
    else if (totalQuantity !== undefined) dispatch(setCartQuantity(totalQuantity));
  }, [dispatch, isAuthenticated, totalQuantity]);

  useEffect(() => {
    // `id` = nội dung thông báo để StrictMode / tải lại không hiện trùng
    data?.notices.forEach((notice) => toast(notice, { id: notice, icon: "⚠️", duration: 6000 }));
  }, [data]);
};

/** Đặt giỏ vừa nhận từ server vào cache (badge được đồng bộ theo bởi useCartSync) */
export const useApplyCart = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (cart: Cart) => queryClient.setQueryData<Cart>(CART_QUERY_KEY, cart),
    [queryClient],
  );
};

/**
 * Thao tác cần đăng nhập (giỏ hàng, nhận mã...): khách bị đưa tới trang đăng nhập,
 * đăng nhập xong quay lại trang đang xem. `message` là lời nhắc hiện cho khách.
 */
export const useRequireLogin = (message = "Vui lòng đăng nhập để sử dụng giỏ hàng") => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (isAuthenticated) return true;

    toast(message);
    navigate(PATHS.login, { state: { from: location } });
    return false;
  }, [isAuthenticated, message, navigate, location]);
};

interface AddToCartParams {
  target: CartTarget;
  quantity?: number;
  /** Tên sản phẩm + phân loại để báo "Đã thêm ..." */
  name: string;
  label?: string;
  /** Có nhiều phân loại mà người mua chưa chọn: chuyển tới trang này để chọn */
  detailUrl?: string;
}

/** Thêm MỘT sản phẩm vào giỏ (trang chi tiết, thẻ sản phẩm) */
export const useAddToCart = () => {
  const navigate = useNavigate();
  const applyCart = useApplyCart();
  const requireLogin = useRequireLogin();

  const mutation = useMutation({
    mutationFn: ({ target, quantity }: AddToCartParams) => cartApi.addItem({ ...target, quantity }),
    onSuccess: (cart, { name, label, quantity = 1 }) => {
      applyCart(cart);
      const title = `"${name}${label ? ` (${label})` : ""}"`;
      toast.success(`Đã thêm ${quantity > 1 ? `${quantity} × ` : ""}${title} vào giỏ hàng`);
    },
    onError: (error, { detailUrl }) => {
      if (detailUrl && getErrorData<{ code: string }>(error)?.code === "VARIANT_REQUIRED") {
        toast("Vui lòng chọn phân loại sản phẩm");
        navigate(detailUrl);
        return;
      }
      toast.error(getErrorMessage(error, "Không thể thêm vào giỏ hàng"));
    },
  });

  const { mutate } = mutation;
  const addToCart = useCallback(
    (params: AddToCartParams) => {
      if (requireLogin()) mutate(params);
    },
    [requireLogin, mutate],
  );

  return { addToCart, isPending: mutation.isPending };
};

/**
 * Thêm NHIỀU mục một lần (thêm tất cả từ yêu thích, hoàn tác xóa giỏ). Chỉ lo cập nhật cache + báo lỗi;
 * nội dung thông báo thành công do nơi gọi quyết định qua `mutate(items, { onSuccess })`.
 */
export const useAddManyToCart = () => {
  const applyCart = useApplyCart();

  return useMutation({
    mutationFn: (items: AddCartItemInput[]) => cartApi.addItems(items),
    onSuccess: ({ cart }) => applyCart(cart),
    onError: (error) => toast.error(getErrorMessage(error, "Không thể thêm vào giỏ hàng")),
  });
};
