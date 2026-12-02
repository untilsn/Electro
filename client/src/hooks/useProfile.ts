import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { userApi } from "@/api/userApi";
import { useAppDispatch } from "@/redux/hooks";
import { setProfile } from "@/redux/slices/userSlice";
import type { MyProfile } from "@/types/user";
import { getErrorMessage } from "@/utils/error";

const PROFILE_QUERY_KEY = ["profile", "me"] as const;

/** Hồ sơ đầy đủ của người đang đăng nhập (SĐT, địa chỉ, cách đăng nhập...) */
export const useMyProfile = () => useQuery({ queryKey: PROFILE_QUERY_KEY, queryFn: userApi.getMe });

/**
 * Sau khi server trả hồ sơ mới: cập nhật cache của query
 * và phần thông tin tối thiểu trong Redux (header/menu hiển thị tên + avatar từ đây).
 */
const useApplyProfile = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return (profile: MyProfile) => {
    queryClient.setQueryData(PROFILE_QUERY_KEY, profile);
    dispatch(
      setProfile({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        avatar: profile.avatar,
      }),
    );
  };
};

export const useUpdateProfile = () => {
  const applyProfile = useApplyProfile();

  return useMutation({
    mutationFn: userApi.updateMe,
    onSuccess: (profile) => {
      applyProfile(profile);
      toast.success("Đã lưu thông tin cá nhân");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể lưu thông tin")),
  });
};

export const useUploadAvatar = () => {
  const applyProfile = useApplyProfile();

  return useMutation({
    mutationFn: userApi.uploadAvatar,
    onSuccess: (profile) => {
      applyProfile(profile);
      toast.success("Đã cập nhật ảnh đại diện");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể tải ảnh lên")),
  });
};

export const useChangePassword = () =>
  useMutation({
    mutationFn: userApi.changePassword,
    onSuccess: () => toast.success("Đổi mật khẩu thành công"),
    onError: (error) => toast.error(getErrorMessage(error, "Không thể đổi mật khẩu")),
  });
