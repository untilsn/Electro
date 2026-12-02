import { useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { orderApi } from "@/api/orderApi";
import { getShippingFee } from "@/constants/checkoutConstant";
import { CART_QUERY_KEY, useCartQuery } from "@/hooks/useCart";
import { usePlaceOrder } from "@/hooks/useOrders";
import { useMyProfile } from "@/hooks/useProfile";
import { useProvinces, useWards } from "@/hooks/useVnAddress";
import { PATHS } from "@/routers/paths";
import { findPlace, withStoredPlace } from "@/utils/address";
import { getErrorData, getErrorMessage } from "@/utils/error";
import { checkoutSchema, type CheckoutFormValues } from "@/validator/checkoutValidator";

const EMPTY_VALUES: CheckoutFormValues = {
  name: "",
  phone: "",
  provinceCode: "",
  wardCode: "",
  addressLine: "",
  note: "",
  paymentMethod: "cod",
};

/** Dữ liệu + thao tác của trang /checkout */
export const useCheckoutPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // fresh: luôn tải lại giỏ khi vào trang để giá / tồn kho đúng lúc thanh toán
  const cartQuery = useCartQuery({ fresh: true });
  const profileQuery = useMyProfile();
  const placeOrder = usePlaceOrder();

  // Đặt xong: giỏ bị dọn nên trang sẽ thấy "giỏ trống" trong tích tắc trước khi chuyển trang -> che đi
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const profile = profileQuery.data;

  // Điền sẵn từ hồ sơ khi tải xong; chỉ giữ lại các ô người dùng đã sửa nếu hồ sơ tải lại
  const values = useMemo<CheckoutFormValues | undefined>(
    () =>
      profile
        ? {
            ...EMPTY_VALUES,
            name: profile.name,
            phone: profile.phone,
            addressLine: profile.address.addressLine,
            provinceCode: profile.address.province?.code ?? "",
            wardCode: profile.address.ward?.code ?? "",
          }
        : undefined,
    [profile],
  );

  const form = useForm<CheckoutFormValues>({
    resolver: yupResolver(checkoutSchema),
    defaultValues: EMPTY_VALUES,
    values,
    resetOptions: { keepDirtyValues: true },
  });

  // ---- Danh sách Tỉnh/Phường (giữ lại địa chỉ đã lưu dù API chưa tải xong)
  const provinceCode = useWatch({ control: form.control, name: "provinceCode" });
  const wardCode = useWatch({ control: form.control, name: "wardCode" });
  const provincesQuery = useProvinces();
  const wardsQuery = useWards(provinceCode);

  const provinceOptions = withStoredPlace(
    provincesQuery.data ?? [],
    profile?.address.province ?? null,
    provinceCode,
  );
  const wardOptions = withStoredPlace(
    wardsQuery.data ?? [],
    profile?.address.ward ?? null,
    wardCode,
  );

  // ---- Tổng tiền (hàng hết hàng không được đặt, không tính tiền)
  const cart = cartQuery.data;
  const items = useMemo(() => cart?.items.filter((item) => !item.outOfStock) ?? [], [cart]);
  const soldOutItems = useMemo(() => cart?.items.filter((item) => item.outOfStock) ?? [], [cart]);
  const shippingFee = cart ? getShippingFee(cart.total) : 0;
  const grandTotal = (cart?.total ?? 0) + shippingFee;

  const submit = form.handleSubmit(async (formValues) => {
    if (!cart || items.length === 0) return;

    const province = findPlace(formValues.provinceCode, provinceOptions);
    const ward = findPlace(formValues.wardCode, wardOptions);
    if (!province || !ward) {
      toast.error("Không xác định được địa chỉ, vui lòng chọn lại Tỉnh/Thành phố và Phường/Xã");
      return;
    }

    try {
      const order = await placeOrder.mutateAsync({
        shippingAddress: {
          name: formValues.name,
          phone: formValues.phone,
          addressLine: formValues.addressLine,
          province,
          ward,
        },
        paymentMethod: formValues.paymentMethod,
        note: formValues.note,
        expectedTotal: grandTotal,
      });

      setPlacedOrderId(order.id);

      if (formValues.paymentMethod === "vnpay") {
        // Đơn đã tạo: chuyển sang VNPay để trả tiền. Không mở được thì vẫn vào trang đơn, bấm "Thanh toán lại" sau
        try {
          toast.loading("Đang chuyển tới VNPay...", { id: "vnpay-redirect" });
          window.location.assign(await orderApi.createVnpayUrl(order.id));
          return;
        } catch (error) {
          toast.dismiss("vnpay-redirect");
          toast.error(getErrorMessage(error, "Không mở được cổng VNPay, bạn có thể thanh toán lại trong đơn hàng"));
        }
      } else {
        toast.success("Đặt hàng thành công!");
      }

      navigate(PATHS.checkoutSuccess(order.id), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể đặt hàng, vui lòng thử lại"));

      // Giá / tồn kho vừa đổi: tải lại giỏ để khách thấy đúng số liệu mới trước khi đặt lại
      if (getErrorData<{ code: string }>(error)?.code === "CART_CHANGED") {
        void queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      }
    }
  });

  return {
    form,
    submit,
    isPlacing: placeOrder.isPending || placedOrderId !== null,

    cart,
    items,
    soldOutItems,
    shippingFee,
    grandTotal,
    isPending: cartQuery.isPending,
    isError: cartQuery.isError,
    refetch: cartQuery.refetch,
    isRedirecting: placedOrderId !== null,

    address: { provincesQuery, wardsQuery, provinceOptions, wardOptions },
  };
};
