import { HEADER_ACCOUNT_MENU } from "@/constants/headerConstant";
import { useChatEnabled } from "@/hooks/useChat";
import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated, selectUser } from "@/redux/slices/userSlice";

/** Số lượng hiển thị trên badge wishlist / giỏ hàng */
export const useHeaderCounts = () => {
  const wishlist = useAppSelector((state) => state.wishlist.items.length);
  const cart = useAppSelector((state) => state.cart.quantity);

  return { wishlist, cart };
};

/** Thông tin user dùng cho TopBar / UserMenu / MobileMenu */
export const useHeaderUser = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  return { isAuthenticated, userName: user?.name };
};

/** Các mục của menu tài khoản (dropdown desktop + menu mobile); mục chat chỉ hiện với tài khoản được chat */
export const useAccountMenuItems = () => {
  const chatEnabled = useChatEnabled();
  return HEADER_ACCOUNT_MENU.filter((item) => !item.chat || chatEnabled);
};
